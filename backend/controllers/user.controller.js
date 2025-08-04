import cloudinary from "../lib/cloudinary.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";

// 🔹 Hash and Save Card Details
export const saveCardDetails = async (userId, cardNumber, expiryMonth, expiryYear, nameOnCard) => {
    try {
        const hashedCardNumber = await bcrypt.hash(cardNumber, 10);
        await User.findByIdAndUpdate(userId, {
            $set: {
                "paymentDetails.cardDetails": {
                    cardNumberHashed: hashedCardNumber,
                    expiryMonth,
                    expiryYear,
                    nameOnCard,
                },
            },
        });
        return { success: true, message: "Card details saved securely!" };
    } catch (error) {
        return { success: false, message: "Error saving card details." };
    }
};


export const getSuggestedConnection = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id)
      .select("connections skills location role description")
      .populate("connections", "_id");

    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const connectedUserIds = currentUser.connections.map((c) =>
      c._id.toString()
    );

    // Fetch all users for embeddings
    const allUsers = await User.find({}).select(
      "name skills location role connections description"
    );

    // Generate Graph-Based Embeddings
    const userEmbeddings = generateEmbeddings(allUsers);

    // Perform Latent Factor Analysis
    const svdRecommendations = performSVD(req.user._id, allUsers);
    const alsRecommendations = performALS(req.user._id, allUsers);

    // Compute Jaccard & TF-IDF Similarities
    const skillBasedSimilarities = allUsers
      .filter((user) => user._id.toString() !== req.user._id)
      .map((user) => ({
        userId: user._id.toString(),
        score: computeJaccardSimilarity(
          new Set(currentUser.skills),
          new Set(user.skills)
        ),
      }));

    const tfidfSimilarities = allUsers
      .filter((user) => user._id.toString() !== req.user._id)
      .map((user) => ({
        userId: user._id.toString(),
        score: computeTfidfSimilarity(
          currentUser.description || "",
          user.description || ""
        ),
      }));

    // Get Cosine Similarity
    const cosineSimilarUsers = cosineSimilarity(
      req.user._id,
      userEmbeddings,
      allUsers
    );

    // Merge Similarity Scores
    const similarityScores = {};
    [
      ...svdRecommendations,
      ...alsRecommendations,
      ...skillBasedSimilarities,
      ...tfidfSimilarities,
      ...cosineSimilarUsers,
    ].forEach(({ userId, score }) => {
      if (!similarityScores[userId]) {
        similarityScores[userId] = 0;
      }
      similarityScores[userId] += score;
    });

    // Sort users by highest similarity score
    const sortedUsers = Object.entries(similarityScores)
      .sort(([, a], [, b]) => b - a)
      .map(([userId]) => userId);

    // Filter out already connected users & self
    const suggestedUsers = await User.find({
      _id: { $in: sortedUsers, $nin: connectedUserIds, $ne: req.user._id },
    }).select("name username profilePicture headline");

    res.json(suggestedUsers);
  } catch (error) {
    console.error("Error in getSuggestedConnections:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const searchUsers = async (req, res) => {
  try {
    const { q = "" } = req.query;
    console.log("Query", q);

    if (!q) {
      return res.status(400).json({ message: "Search query is required" });
    }

    // Make sure the query is flexible and case-insensitive
    const users = await User.find({
      $or: [
        { name: { $regex: q, $options: "i" } }, // Matches names partially (case-insensitive)
        { username: { $regex: q, $options: "i" } }, // Matches usernames
        { skills: { $regex: q, $options: "i" } }, // Matches skills
      ],
    }).select("name username profilePicture headline");

    if (users.length === 0) {
      return res.status(404).json({ message: "No users found" }); // Better error message
    }
    console.log(users);
    res.json(users);
  } catch (error) {
    console.error("Error in searchUsers:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getPublicProfile = async (req, res) => {
  try {
    console.log("Params:", req.params);
    const user = await User.findOne({ username: req.params.username }).select(
      "-password"
    );
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (error) {
    console.log("Error in getProfilePicture controller:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "username",
      "headline",
      "about",
      "location",
      "profilePicture",
      "bannerImg",
      "skills",
      "experience",
      "education",
      "role",
      "achievements",
      "yearOfEstablishment",
      "type",
      "mission",
    ];
    const updatedData = {};
    for (const field of allowedFields) {
      if (req.body[field]) {
        updatedData[field] = req.body[field];
      }
    }

    if (req.body.profilePicture) {
      const result = await cloudinary.uploader.upload(req.body.profilePicture);
      updatedData.profilePicture = result.secure_url;
    }

    if (req.body.bannerImg) {
      const result = await cloudinary.uploader.upload(req.body.bannerImg);
      updatedData.bannerImg = result.secure_url;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updatedData },
      { new: true }
    ).select("-password");
    res.json(user);
  } catch (error) {
    console.log("Error in updateProfile controller:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getSuggestedConnections = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id).select("connections");

    //find users who are not connected and also do not recommend our own profile
    const suggestedsUser = await User.find({
      _id: {
        $ne: req.user._id,
        $nin: currentUser.connections,
      },
    })
      .select("name username profilePicture headline")
      .limit(3);

    res.json(suggestedsUser);
  } catch (error) {
    console.log("Error in getsuggestedConnections controller:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
