import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAtomValue } from 'jotai'
import { authTokenAtom } from '../store/auth'
import { api } from '../services/api'
import ProtectedMedia from '../components/ProtectedMedia'

export default function TestRunner() {
    const { type, id } = useParams()
    const navigate = useNavigate()
    const [testData, setTestData] = useState(null)
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
    const [answers, setAnswers] = useState({})
    const [loading, setLoading] = useState(true)
    const [reportingAudio, setReportingAudio] = useState(false)
    const token = useAtomValue(authTokenAtom)

    useEffect(() => {
        if (!token) return

        // FIX: Removed /data prefix
        api.fetchData(token, `${type}/${id}/data.json`)
            .then(data => {
                setTestData(data)
                setLoading(false)
            })
            .catch(err => {
                console.error('Error loading test:', err)
                setLoading(false)
            })
    }, [type, id, token])

    const handleAnswerSelect = (questionId, answerIndex) => {
        setAnswers(prev => ({
            ...prev,
            [questionId]: answerIndex
        }))
    }

    const handleNext = () => {
        if (currentQuestionIndex < testData.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1)
        }
    }

    const handlePrevious = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1)
        }
    }

    const handleSubmit = () => {
        navigate('/results', {
            state: {
                testData,
                answers,
                type,
                id
            }
        })
    }

    const handleReportAudio = async () => {
        if (reportingAudio) return

        setReportingAudio(true)
        const currentQuestion = testData[currentQuestionIndex]

        try {
            await api.reportAudio(token, {
                testType: type,
                testId: id,
                questionId: currentQuestion.id,
                audioPath: currentQuestion.localAudioPath,
                issue: 'User reported poor audio quality (noisy/unclear)',
                timestamp: new Date().toISOString()
            })

            alert('Thank you! Audio quality issue has been reported and will be reviewed.')
        } catch (error) {
            console.error('Error reporting audio:', error)
            alert('Failed to submit report. Please try again.')
        } finally {
            setReportingAudio(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-xl">Loading test...</div>
            </div>
        )
    }

    if (!testData || testData.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-xl text-red-600">Error loading test data</div>
            </div>
        )
    }

    const currentQuestion = testData[currentQuestionIndex]
    const progress = ((currentQuestionIndex + 1) / testData.length) * 100

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800 mb-4">
                    {type === 'written' ? 'Compréhension Écrite' : 'Compréhension Orale'} - {id.replace('test_', 'Test ')}
                </h1>

                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                        className="bg-blue-600 h-2 rounded-full transition-all"
                        style={{ width: `${progress}%` }}
                    />
                </div>
                <div className="text-sm text-gray-600 mt-2">
                    Question {currentQuestionIndex + 1} of {testData.length}
                </div>
            </div>

            {/* Question Card */}
            <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
                {/* Question Text */}
                {currentQuestion.text && (
                    <div className="mb-6 text-gray-700 whitespace-pre-wrap">
                        {currentQuestion.text}
                    </div>
                )}

                {/* Image */}
                {currentQuestion.imageUrl && (
                    <div className="mb-6">
                        <ProtectedMedia
                            type="img"
                            // FIX: Removed /data prefix
                            src={`${type}/${id}/${currentQuestion.localImagePath}`}
                            alt={`Question ${currentQuestion.index}`}
                            className="max-w-full h-auto rounded-lg shadow-md"
                        />
                    </div>
                )}

                {/* Audio */}
                {currentQuestion.audioUrl && (
                    <div className="mb-6">
                        <ProtectedMedia
                            type="audio"
                            controls
                            className="w-full mb-2"
                            // FIX: Removed /data prefix
                            src={`${type}/${id}/${currentQuestion.localAudioPath}`}
                        >
                            Your browser does not support the audio element.
                        </ProtectedMedia>
                        <div className="flex justify-end">
                            <button
                                onClick={handleReportAudio}
                                disabled={reportingAudio}
                                className="text-sm text-red-600 hover:text-red-800 flex items-center gap-1"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                                {reportingAudio ? 'Reporting...' : 'Report Audio Issue'}
                            </button>
                        </div>
                    </div>
                )}

                {/* Answer Options */}
                <div className="space-y-3">
                    {currentQuestion.options.map((option, index) => (
                        <label
                            key={index}
                            className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${answers[currentQuestion.id] === index
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-200 hover:border-gray-300'
                                }`}
                        >
                            <input
                                type="radio"
                                name={`question-${currentQuestion.id}`}
                                checked={answers[currentQuestion.id] === index}
                                onChange={() => handleAnswerSelect(currentQuestion.id, index)}
                                className="mr-3"
                            />
                            <span className="text-gray-800">{option.text}</span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center">
                <button
                    onClick={handlePrevious}
                    disabled={currentQuestionIndex === 0}
                    className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    ← Previous
                </button>

                <div className="text-sm text-gray-600">
                    {Object.keys(answers).length} / {testData.length} answered
                </div>

                {currentQuestionIndex === testData.length - 1 ? (
                    <button
                        onClick={handleSubmit}
                        className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                        Submit Test
                    </button>
                ) : (
                    <button
                        onClick={handleNext}
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Next →
                    </button>
                )}
            </div>
        </div>
    )
}
