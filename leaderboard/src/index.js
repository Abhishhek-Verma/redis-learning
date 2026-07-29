import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());
const redis = new Redis(process .env.REDIS_URL || "redis://localhost:6379");


const LEADERBOARD_KEY = "leaderboard:scores";


app.post("/post/:id/view", async (req, res) => {
		const postId = req.params.id;
		const views = await redis.incr(`post:${postId}:views`);

		res.json({
			message: "Post view count incremented",
			postId,
			views
		});
});

app.post("/leaderboard/score", async (req, res) => {
	try {
		const { userId, points } = req.body;

		if (!userId) {
			return res.status(400).json({ error: "userId is required" });
		}

		const incrementBy = Number(points ?? 0);

		if (!Number.isFinite(incrementBy)) {
			return res.status(400).json({ error: "points must be a valid number" });
		}

		const newScore = await redis.zincrby(LEADERBOARD_KEY, incrementBy, String(userId));

		res.json({
			message: "Score updated",
			userId: String(userId),
			addedPoints: incrementBy,
			score: Number(newScore)
		});
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

app.get("/leaderboard", async (_req, res) => {
	try {
		const top = await redis.zrevrange(LEADERBOARD_KEY, 0, 9, "WITHSCORES");
		const leaders = [];

		for (let i = 0; i < top.length; i += 2) {
			leaders.push({
				userId: top[i],
				score: Number(top[i + 1])
			});
		}

		res.json({
			message: "Top 10 leaders",
			leaders
		});
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

app.get("/leaderboard/:userid/rank", async (req, res) => {
	try {
		const userId = String(req.params.userid);
		const rank = await redis.zrevrank(LEADERBOARD_KEY, userId);

		if (rank === null) {
			return res.status(404).json({ error: "User not found on leaderboard", userId });
		}

		const score = await redis.zscore(LEADERBOARD_KEY, userId);

		res.json({
			userId,
			rank: rank + 1,
			score: Number(score)
		});
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

app.listen(3000, () => {
	console.log(`Leaderboard API is running on port ${process.env.PORT || 3000}`);
});
