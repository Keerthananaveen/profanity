import { error } from "console";
import express from "express";
import jwt from "jsonwebtoken";
const app = express();
app.use(express.json());

const secretkey = 'Secret';

app.post("/user/login", async(req, res) => {
    const { username, email } = req.body;
    if (!username || !email) {
        res.status(400).json({
            error: "Username and email is required"
        });
    }
    const token = jwt.sign({ username }, secretkey, { expiresIn: "1h" });
    res.json({ token });
});

function verify(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        res.status(401).json({ error: "Provide the token" });
    }
    const token = authHeader.split(" ")[1];
    jwt.verify(token, secretkey, (err, decoded) => {
        if (err) return res.status(401).json({ error: "Invalid token" });
        req.user = decoded;
        next();
    });
};

app.post("/filter", verify, async(req, res) => {
    const body = req.body || {};
    const { text } = body;

    if (!text) {
        return res.status(400).json({ error: "Text is required" });
    }

    const apiURL = `https://www.purgomalum.com/service/json?text=${text}`;

    try {
        const response = await fetch(apiURL);
        const data = await response.json();

        return res.json({
            original: text,
            filtered: data.result,
        });

    } catch (error) {
        return res.status(500).json({
            error: "Could not contact profanity API",
        });
    }
});

app.listen(3000, () => {
    console.log("Profanity filter API running on http://localhost:3000");
});