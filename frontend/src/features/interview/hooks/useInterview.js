import { getAllInterviewReports, generateInterviewReport, getInterviewReportById, generateResumePdf } from "../services/interview.api"
import { useCallback, useContext } from "react"
import { InterviewContext } from "../interview.context.state"

const normalizeReport = (report) => {
    if (!report) return null

    return {
        ...report,
        technicalQuestions: report.technicalQuestions ?? report.technicalQuestion ?? [],
        behavioralQuestions: report.behavioralQuestions ?? report.behavioralQuestion ?? [],
        skillGaps: (report.skillGaps ?? report.skillGap ?? []).map((gap) => ({
            ...gap,
            skill: gap.skill ?? gap.skills,
        })),
        preparationPlan: (report.preparationPlan ?? []).map((day) => ({
            ...day,
            day: day.day ?? day.days,
            tasks: day.tasks ?? day.task ?? [],
        })),
    }
}


export const useInterview = () => {

    const context = useContext(InterviewContext)

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const { loading, setLoading, report, setReport, reports, setReports, error, setError } = context

    const generateReport = async ({ jobDescription, selfDescription, resumeFile }) => {
        setLoading(true)
        setError("")
        let response = null
        try {
            response = await generateInterviewReport({ jobDescription, selfDescription, resumeFile })
            setReport(normalizeReport(response.interviewReport))
        } catch (error) {
            setError(error.response?.data?.message || error.message || "Unable to generate the report.")
            throw error
        } finally {
            setLoading(false)
        }

        return normalizeReport(response?.interviewReport)
    }

    const getReportById = useCallback(async (interviewId, { signal } = {}) => {
        setLoading(true)
        setError("")
        setReport(null)
        let response = null
        try {
            response = await getInterviewReportById(interviewId, { signal })
            setReport(normalizeReport(response.interviewReport))
        } catch (error) {
            if (!signal?.aborted) setError(error.response?.data?.message || error.message || "Unable to load the report.")
        } finally {
            if (!signal?.aborted) setLoading(false)
        }
        return normalizeReport(response?.interviewReport)
    }, [setLoading, setError, setReport])

    const getReports = useCallback(async ({ signal } = {}) => {
        setLoading(true)
        setError("")
        let response = null
        try {
            response = await getAllInterviewReports({ signal })
            setReports(response?.interviewReports ?? [])
        } catch (error) {
            if (!signal?.aborted) setError(error.response?.data?.message || error.message || "Unable to load saved reports.")
        } finally {
            if (!signal?.aborted) setLoading(false)
        }

        return response?.interviewReports ?? []
    }, [setLoading, setError, setReports])

    const getResumePdf = async (interviewReportId) => {
        setLoading(true)
        setError("")
        let response = null
        try {
            response = await generateResumePdf({ interviewReportId })
            const url = window.URL.createObjectURL(new Blob([ response ], { type: "application/pdf" }))
            const link = document.createElement("a")
            link.href = url
            link.setAttribute("download", `resume_${interviewReportId}.pdf`)
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.setTimeout(() => window.URL.revokeObjectURL(url), 1000)
        }
        catch (error) {
            setError(error.response?.data?.message || error.message || "Unable to generate the PDF.")
        } finally {
            setLoading(false)
        }
    }

    return { loading, report, reports, error, generateReport, getReportById, getReports, getResumePdf }

}
