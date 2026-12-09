require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});

const {
  generateInterviewReport,
} = require("./services/ai.services");

async function testGemini() {
  try {
    console.log("=================================");
    console.log("🧪 GEMINI INTERVIEW AI TEST");
    console.log("=================================");

    console.log("Checking API key...");

    if (!process.env.GEMINI_API_KEY && !process.env.GOOGLE_GENAI_API_KEY) {
      throw new Error("GEMINI_API_KEY or GOOGLE_GENAI_API_KEY not found in .env");
    }

    console.log("✅ API key found");
    console.log("");

    const report = await generateInterviewReport({
      resume: `
B.Tech Computer Engineering student.
Skills:
JavaScript, React, Node.js, Express.js,
MongoDB, Python, FastAPI, REST APIs,
Git, GitHub and basic AI/RAG.
      `,

      selfDescription: `
I am a computer engineering student interested
in full-stack development and AI engineering.
I enjoy building practical web applications
and learning backend technologies.
      `,

      jobDescription: `
We are looking for a Junior Full Stack Developer.

Requirements:
- JavaScript
- React.js
- Node.js
- Express.js
- MongoDB
- REST APIs
- Git and GitHub
- Problem solving
- Good communication
      `,
    });

    console.log("");
    console.log("=================================");
    console.log("✅ GEMINI AI WORKING");
    console.log("=================================");

    console.log("");
    console.log(
      JSON.stringify(report, null, 2)
    );

    console.log("");
    console.log("=================================");
    console.log("🎉 TEST COMPLETED SUCCESSFULLY");
    console.log("=================================");

  } catch (error) {
    console.error("");
    console.error("=================================");
    console.error("❌ GEMINI AI TEST FAILED");
    console.error("=================================");

    console.error(error.message);

    console.error("");
    process.exitCode = 1;
  }
}

testGemini();
