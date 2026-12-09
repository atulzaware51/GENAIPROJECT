const { PDFParse } = require("pdf-parse")
const { generateInterviewReport, generateResumePdf } = require("../services/ai.services")
const interviewReportModel = require("../models/interviewReportModel")
const mongoose = require("mongoose")

const REPORT_FIELDS = "-resume -selfDescription -jobDescription -user -__v"
const MAX_RESUME_TEXT_LENGTH = 30000
const MAX_JOB_DESCRIPTION_LENGTH = 20000
const MAX_SELF_DESCRIPTION_LENGTH = 5000

function isValidReportId(id) {
    return /^[a-f\d]{24}$/i.test(id)
}

function publicReport(report) {
    const data = report.toObject ? report.toObject() : { ...report }
    delete data.resume
    delete data.selfDescription
    delete data.jobDescription
    delete data.user
    delete data.__v
    return data
}

/**
 * @description Controller to generate interview report based on user self description, resume and job description.
 */
async function generateInterViewReportController(req, res) {
    try {
        const selfDescription = typeof req.body?.selfDescription === "string" ? req.body.selfDescription.trim() : ""
        const jobDescription = typeof req.body?.jobDescription === "string" ? req.body.jobDescription.trim() : ""

        if (!jobDescription) {
            return res.status(400).json({ message: "Job description is required." })
        }
        if (jobDescription.length > MAX_JOB_DESCRIPTION_LENGTH) {
            return res.status(400).json({ message: "Job description must be 20,000 characters or fewer." })
        }
        if (!req.file) return res.status(400).json({ message: "A PDF resume is required." })
        if (!selfDescription) return res.status(400).json({ message: "Self description is required." })
        if (selfDescription.length > MAX_SELF_DESCRIPTION_LENGTH) {
            return res.status(400).json({ message: "Self description must be 5,000 characters or fewer." })
        }
        if (req.file.buffer.length < 5 || req.file.buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
            return res.status(400).json({ message: "The uploaded file is not a valid PDF." })
        }

        let resume = ""
        let parser
        try {
            parser = new PDFParse({ data: new Uint8Array(req.file.buffer) })
            const resumeContent = await parser.getText()
            resume = (resumeContent?.text || "").trim()
        } catch (pdfErr) {
            console.error("PDF Parsing error:", pdfErr)
            return res.status(400).json({ message: "Could not read text from the provided PDF file." })
        } finally {
            if (parser) await parser.destroy()
        }

        if (!resume) {
            return res.status(400).json({ message: "The uploaded PDF does not contain readable text." })
        }
        if (resume.length > MAX_RESUME_TEXT_LENGTH) {
            return res.status(400).json({ message: "The resume contains too much text to process." })
        }

        const interViewReportByAi = await generateInterviewReport({
            resume,
            selfDescription,
            jobDescription
        })

        const interviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume,
            selfDescription,
            jobDescription,
            ...interViewReportByAi
        })

        return res.status(201).json({
            message: "Interview report generated successfully.",
            interviewReport: publicReport(interviewReport)
        })
    } catch (error) {
        console.error("Generate interview report error:", error.message)
        return res.status(500).json({
            message: "Failed to generate interview report."
        })
    }
}

/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {
    try {
        const { interviewId } = req.params
        if (!isValidReportId(interviewId)) {
            return res.status(404).json({ message: "Interview report not found." })
        }

        const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })
            .select(REPORT_FIELDS)
            .lean()

        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found."
            })
        }

        return res.status(200).json({
            message: "Interview report fetched successfully.",
            interviewReport
        })
    } catch (error) {
        console.error("Get interview report by ID error:", error.message)
        return res.status(500).json({
            message: "Failed to fetch interview report."
        })
    }
}

/** 
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {
    try {
        const rawLimit = Number.parseInt(req.query.limit, 10)
        const limit = Number.isInteger(rawLimit) ? Math.min(Math.max(rawLimit, 1), 100) : 50
        const interviewReports = await interviewReportModel.find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .limit(limit)
            .select("-resume -selfDescription -jobDescription -user -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")
            .lean()

        return res.status(200).json({
            message: "Interview reports fetched successfully.",
            interviewReports
        })
    } catch (error) {
        console.error("Get all interview reports error:", error.message)
        return res.status(500).json({
            message: "Failed to fetch interview reports."
        })
    }
}

/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */
async function generateResumePdfController(req, res) {
    try {
        const { interviewReportId } = req.params
        if (!isValidReportId(interviewReportId)) {
            return res.status(404).json({ message: "Interview report not found." })
        }

        const interviewReport = await interviewReportModel.findOne({ _id: interviewReportId, user: req.user.id })

        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found."
            })
        }

        const { resume, jobDescription, selfDescription } = interviewReport

        const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription })

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`
        })

        return res.send(pdfBuffer)
    } catch (error) {
        console.error("Generate resume PDF error:", error.message)
        return res.status(500).json({
            message: "Failed to generate resume PDF."
        })
    }
}

module.exports = {
    generateInterViewReportController,
    getInterviewReportByIdController,
    getAllInterviewReportsController,
    generateResumePdfController
}
