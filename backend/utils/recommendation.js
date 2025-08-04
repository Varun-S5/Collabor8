import mongoose from "mongoose";
import User from "../models/user.model.js"; // Assuming a User model is defined

async function fetchUserGraph() {
  const users = await User.find({}).select("_id connections");

  let graph = {};
  let nodes = new Set();

  users.forEach((user) => {
    const userId = user._id.toString();
    nodes.add(userId);
    graph[userId] = user.connections.map((conn) => conn.toString());
  });

  return { graph, nodes: Array.from(nodes) };
}
function buildAdjacencyMatrix(graph, nodes) {
  const size = nodes.length;
  const nodeIndex = Object.fromEntries(nodes.map((node, i) => [node, i]));
  const adjMatrix = Array(size)
    .fill(null)
    .map(() => Array(size).fill(0));

  nodes.forEach((node) => {
    const i = nodeIndex[node];
    const neighbors = graph[node] || [];
    if (neighbors.length > 0) {
      const weight = 1 / neighbors.length;
      neighbors.forEach((neighbor) => {
        const j = nodeIndex[neighbor];
        adjMatrix[j][i] = weight; // Transposed adjacency matrix
      });
    }
  });

  return { adjMatrix, nodeIndex };
}
function computePageRank(
  adjMatrix,
  nodes,
  damping = 0.85,
  maxIter = 100,
  tol = 1e-6
) {
  const size = nodes.length;
  let ranks = Array(size).fill(1 / size);
  let prevRanks = Array(size).fill(0);
  let diff = 1;

  while (maxIter-- > 0 && diff > tol) {
    prevRanks = [...ranks];
    ranks = ranks.map((_, i) => {
      let sum = 0;
      for (let j = 0; j < size; j++) {
        sum += adjMatrix[i][j] * prevRanks[j];
      }
      return (1 - damping) / size + damping * sum;
    });

    diff = ranks.reduce((acc, val, i) => acc + Math.abs(val - prevRanks[i]), 0);
  }

  return Object.fromEntries(nodes.map((node, i) => [node, ranks[i]]));
}
async function updatePageRankInDB(pageRanks) {
  const bulkOps = Object.entries(pageRanks).map(([userId, score]) => ({
    updateOne: {
      filter: { _id: userId },
      update: { $set: { pageRank: score } },
    },
  }));

  if (bulkOps.length > 0) {
    await User.bulkWrite(bulkOps);
  }
}
async function runPageRank() {
  await mongoose.connect("mongodb://localhost:27017/your_database");

  const { graph, nodes } = await fetchUserGraph();

  const { adjMatrix } = buildAdjacencyMatrix(graph, nodes);

  const pageRanks = computePageRank(adjMatrix, nodes);

  await updatePageRankInDB(pageRanks);

  mongoose.disconnect();
}

runPageRank();
export const getRankedConnections = async (req, res) => {
  try {
    const rankedUsers = await User.find({})
      .select("name username profilePicture pageRank")
      .sort({ pageRank: -1 });

    res.json(rankedUsers);
  } catch (error) {
    console.error("Error in getRankedConnections:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
