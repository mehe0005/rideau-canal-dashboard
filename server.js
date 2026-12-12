require("dotenv").config();

const express = require("express");
const { CosmosClient } = require("@azure/cosmos");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));

const client = new CosmosClient({
    endpoint: process.env.COSMOS_ENDPOINT,
    key: process.env.COSMOS_KEY
});

const container = client
    .database(process.env.COSMOS_DATABASE || "RideauCanalDB")
    .container(process.env.COSMOS_CONTAINER || "SensorAggregations");

app.get("/api/history", async (req, res) => {
    try {
        const query = {
            query: "SELECT * FROM c"
        };

        const { resources } = await container.items
            .query(query)
            .fetchAll();

        const oneHourAgo = Date.now() - 60 * 60 * 1000;

        const history = resources
            .filter(item =>
                item.windowEnd &&
                new Date(item.windowEnd).getTime() >= oneHourAgo
            )
            .sort((a, b) =>
                new Date(a.windowEnd) - new Date(b.windowEnd)
            );

        res.json(history);


    } catch (error) {
        console.error("Cosmos DB error:", error.message);
        res.status(500).json({
            error: "Unable to retrieve sensor data"
        });
    }
});

app.get("/api/health", (req, res) => {
    res.json({ status: "Dashboard server is running" });
});

app.listen(PORT, () => {
    console.log(`Dashboard running at http://localhost:${PORT}`);
});
