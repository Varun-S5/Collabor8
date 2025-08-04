const mongoose = require("mongoose");
const math = require("mathjs");

// MongoDB Connection
mongoose.connect("mongodb://localhost:27017/pagerankDB", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Define Mongoose Schemas
const Node = mongoose.model(
  "Node",
  new mongoose.Schema({ _id: Number, pageRank: Number })
);
const Edge = mongoose.model(
  "Edge",
  new mongoose.Schema({ from: Number, to: Number })
);

// Fetch graph data from MongoDB
async function fetchGraphData() {
  const nodes = await Node.find();
  const edges = await Edge.find();

  const nodeIds = nodes.map((node) => node._id);
  const n = nodeIds.length;
  const idToIndex = Object.fromEntries(nodeIds.map((id, index) => [id, index]));

  let adjMatrix = math.zeros(n, n)._data;

  edges.forEach(({ from, to }) => {
    if (idToIndex.hasOwnProperty(from) && idToIndex.hasOwnProperty(to)) {
      adjMatrix[idToIndex[to]][idToIndex[from]] = 1;
    }
  });

  return { adjMatrix, n, nodeIds };
}

// Initialize PageRank vector with equal probabilities
function initializePageRank(n) {
  return math.divide(math.ones(n), n)._data;
}

// Normalize the adjacency matrix to create the transition matrix
function normalizeMatrix(adjMatrix, n) {
  let outDegree = math.sum(adjMatrix, 0);
  outDegree = outDegree.map((d) => (d === 0 ? 1 : d)); // Handle dangling nodes
  return math.dotDivide(adjMatrix, outDegree)._data;
}

// Compute PageRank scores
async function pagerank(alpha = 0.85, tol = 1.0e-6, maxIter = 100) {
  const { adjMatrix, n, nodeIds } = await fetchGraphData();
  let pr = initializePageRank(n);
  let M = normalizeMatrix(adjMatrix, n);

  for (let iter = 0; iter < maxIter; iter++) {
    let newPr = math.add(
      math.multiply(alpha, math.multiply(M, pr)),
      (1 - alpha) / n
    )._data;
    let diff = math.norm(math.subtract(newPr, pr), 1);
    if (diff < tol) break;
    pr = newPr;
  }

  const result = Object.fromEntries(
    nodeIds.map((id, index) => [id, pr[index]])
  );
  console.log("PageRank Scores:", result);
  return result;
}

// Save PageRank scores back to MongoDB
async function savePageRankResults() {
  const scores = await pagerank();
  for (const [id, score] of Object.entries(scores)) {
    await Node.updateOne({ _id: Number(id) }, { $set: { pageRank: score } });
  }
  console.log("PageRank scores saved to database.");
}

// Execute the PageRank computation and save results
savePageRankResults().then(() => mongoose.connection.close());

class PageRank {
  constructor(
    links,
    dampingFactor = 0.85,
    epsilon = 1.0e-8,
    maxIterations = 100
  ) {
    this.links = links;
    this.dampingFactor = dampingFactor;
    this.epsilon = epsilon;
    this.maxIterations = maxIterations;
    this.numPages = links.length;
    this.pageRank = new Array(this.numPages).fill(1.0 / this.numPages);
  }

  // Build the transition matrix from the links
  buildTransitionMatrix() {
    const transitionMatrix = Array.from({ length: this.numPages }, () =>
      new Array(this.numPages).fill(0)
    );

    for (let i = 0; i < this.numPages; i++) {
      const outboundLinks = this.links[i].filter((link) => link === 1).length;
      for (let j = 0; j < this.numPages; j++) {
        if (this.links[i][j] === 1) {
          transitionMatrix[j][i] = 1.0 / outboundLinks;
        }
      }
    }

    return transitionMatrix;
  }

  // Perform the PageRank computation
  compute() {
    const transitionMatrix = this.buildTransitionMatrix();
    let iteration = 0;
    let delta = 1.0;

    while (iteration < this.maxIterations && delta > this.epsilon) {
      const newPageRank = new Array(this.numPages).fill(0);

      for (let i = 0; i < this.numPages; i++) {
        for (let j = 0; j < this.numPages; j++) {
          newPageRank[i] += transitionMatrix[i][j] * this.pageRank[j];
        }
        newPageRank[i] =
          (1 - this.dampingFactor) / this.numPages +
          this.dampingFactor * newPageRank[i];
      }

      delta = 0;
      for (let i = 0; i < this.numPages; i++) {
        delta += Math.abs(newPageRank[i] - this.pageRank[i]);
      }

      this.pageRank = newPageRank;
      iteration++;
    }

    return this.pageRank;
  }

  // Get the ranked pages
  getRankedPages() {
    const rankedPages = this.pageRank
      .map((rank, index) => ({ index, rank }))
      .sort((a, b) => b.rank - a.rank)
      .map((page) => `Page ${page.index + 1}: ${page.rank.toFixed(6)}`);

    return rankedPages;
  }
}

const pageRank = new PageRank(links);
pageRank.compute();

// Using mathjs for matrix operations (install using npm install mathjs)
const math = require("mathjs");

// PageRank function using the sparse linear system solver
function pagerank(A, p = 0.85, personalize = null, reverse = false) {
  if (reverse) {
    A = math.transpose(A); // Transpose the matrix if reverse is true
  }

  const n = A.length;
  const r = math.sum(A, 1); // Sum along rows to get the degree vector

  // Ensure the degree vector has no zero values
  const D_1 = math.diag(r.map((val) => 1 / val));

  if (!personalize) {
    personalize = Array(n).fill(1);
  }

  // Normalize personalize vector
  const s = math.multiply(personalize / math.sum(personalize), n);

  const I = math.eye(n); // Identity matrix
  const M = math.subtract(I, math.multiply(p, math.transpose(A), D_1));

  const x = math.lusolve(M, s);
  return math.divide(x, math.sum(x)); // Normalize the result
}

// PageRank Power method
function pagerankPower(
  A,
  p = 0.85,
  maxIter = 100,
  tol = 1e-6,
  personalize = null,
  reverse = false
) {
  if (reverse) {
    A = math.transpose(A); // Transpose the matrix if reverse is true
  }

  const n = A.length;
  const r = math.sum(A, 1); // Sum along rows to get the degree vector

  const D_1 = math.diag(r.map((val) => 1 / val));

  if (!personalize) {
    personalize = Array(n).fill(1);
  }

  const s = math.multiply(personalize / math.sum(personalize), n);

  const z_T = math.multiply(
    ((1 - p) * (r !== 0) + (r === 0)) / n,
    math.ones(1, n)
  );
  const W = math.multiply(p, math.transpose(A), D_1);

  let x = math.divide(s, n);
  let oldx = math.zeros([n, 1]);

  let iteration = 0;
  while (math.norm(math.subtract(x, oldx)) > tol) {
    oldx = x;
    x = math.add(math.multiply(W, x), math.multiply(s, math.multiply(z_T, x)));
    iteration += 1;

    if (iteration >= maxIter) {
      break;
    }
  }

  return math.divide(x, math.sum(x)); // Normalize the result
}
