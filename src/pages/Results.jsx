import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAtomValue } from 'jotai'
import { authTokenAtom } from '../store/auth'
import { api } from '../services/api'
import { UserDataService } from '../services/UserDataService'
import ProtectedMedia from '../components/ProtectedMedia'

export default function Results() {
    const location = useLocation()
    const navigate = useNavigate()
    const { testData, answers, type, id } = location.state || {}
    const token = useAtomValue(authTokenAtom)

    const [fetchedTestData, setFetchedTestData] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const dataToUse = testData || fetchedTestData

    useEffect(() => {
        console.log('Results Page State:', { testData, answers, type, id })

        if (!testData && type && id) {
            console.log('Fetching test data for:', type, id)
            setLoading(true)

            if (token) {
                // FIX: Removed /data prefix
                api.fetchData(token, `${type}/${id}/data.json`)
                    .then(data => {
                        console.log('Fetched data:', data)
                        setFetchedTestData(data)
                        setLoading(false)
                    })
                    .catch(err => {
                        console.error('Error loading test data:', err)
                        setError(err.message)
                        setLoading(false)
                    })
            } else {
                setError('Authentication required to load results')
                setLoading(false)
            }
        } else if (!id) {
            console.error('Missing Test ID')
        }
    }, [testData, type, id, token])

    // Save result to history
    useEffect(() => {
        if (testData && answers) {
            // Calculate score for saving
            const totalQuestions = testData.length
            let correctAnswers = 0
            testData.forEach(question => {
                if (answers[question.id] === question.correctAnswerIndex) {
                    correctAnswers++
                }
            })
            const score = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0

            UserDataService.saveResult({
                testName: id?.replace('test_', 'Test '),
                testId: id,
                type: type,
                score: score,
                totalQuestions: totalQuestions,
                correctAnswers: correctAnswers,
                answers: answers
            }).catch(err => console.error('Error saving result:', err));
        }
    }, []) // Run once on mount

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-xl">Loading results...</div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <p className="text-xl text-red-600 mb-4">Error: {error}</p>
                    <button
                        onClick={() => navigate('/')}
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Return to Dashboard
                    </button>
                </div>
            </div>
        )
    }

    if (!dataToUse || !answers) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <p className="text-xl text-red-600 mb-4">No test results available</p>
                    <button
                        onClick={() => navigate('/')}
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Return to Dashboard
                    </button>
                </div>
            </div>
        )
    }

    // Calculate score
    const totalQuestions = dataToUse.length
    const answeredQuestions = Object.keys(answers).length
    let correctAnswers = 0

    dataToUse.forEach(question => {
        if (answers[question.id] === question.correctAnswerIndex) {
            correctAnswers++
        }
    })

    const score = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">
                    Test Results
                </h1>
                <p className="text-gray-600">
                    {type === 'written' ? 'Compréhension Écrite' : 'Compréhension Orale'} - {id?.replace('test_', 'Test ')}
                </p>
            </div>

            {/* Score Summary */}
            <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
                <div className="text-center">
                    <div className="text-6xl font-bold mb-4" style={{
                        color: score >= 70 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444'
                    }}>
                        {score.toFixed(1)}%
                    </div>
                    <div className="text-xl text-gray-700 mb-6">
                        {correctAnswers} / {totalQuestions} correct
                    </div>
                    <div className="flex justify-center gap-8 text-sm">
                        <div>
                            <span className="text-gray-600">Answered: </span>
                            <span className="font-semibold">{answeredQuestions}</span>
                        </div>
                        <div>
                            <span className="text-gray-600">Unanswered: </span>
                            <span className="font-semibold">{totalQuestions - answeredQuestions}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Detailed Results */}
            <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
                <h2 className="text-2xl font-semibold mb-6 text-gray-800">
                    Question Breakdown
                </h2>
                <div className="space-y-4">
                    {dataToUse.map((question, index) => {
                        const userAnswer = answers[question.id]
                        const isCorrect = userAnswer === question.correctAnswerIndex
                        const wasAnswered = userAnswer !== undefined

                        return (
                            <div
                                key={question.id}
                                className={`p-4 rounded-lg border-2 ${!wasAnswered
                                    ? 'border-gray-300 bg-gray-50'
                                    : isCorrect
                                        ? 'border-green-500 bg-green-50'
                                        : 'border-red-500 bg-red-50'
                                    }`}
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div className="font-semibold text-gray-800">
                                        Question {index + 1}
                                    </div>
                                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${!wasAnswered
                                        ? 'bg-gray-200 text-gray-700'
                                        : isCorrect
                                            ? 'bg-green-200 text-green-800'
                                            : 'bg-red-200 text-red-800'
                                        }`}>
                                        {!wasAnswered ? 'Not Answered' : isCorrect ? 'Correct' : 'Incorrect'}
                                    </div>
                                </div>

                                {question.imageUrl && (
                                    <div className="mb-3">
                                        <ProtectedMedia
                                            type="img"
                                            // FIX: Removed /data prefix
                                            src={`${type}/${id}/${question.localImagePath}`}
                                            alt={`Question ${question.index}`}
                                            className="max-w-xs h-auto rounded shadow-sm"
                                        />
                                    </div>
                                )}

                                {question.localAudioPath && (
                                    <div className="mb-3">
                                        <ProtectedMedia
                                            type="audio"
                                            controls
                                            className="w-full"
                                            // FIX: Removed /data prefix
                                            src={`${type}/${id}/${question.localAudioPath}`}
                                        >
                                            Your browser does not support the audio element.
                                        </ProtectedMedia>
                                    </div>
                                )}

                                <div className="space-y-2 mt-3">
                                    {question.options.map((option, optIndex) => {
                                        const isUserAnswer = userAnswer === optIndex
                                        const isCorrectAnswer = question.correctAnswerIndex === optIndex

                                        return (
                                            <div
                                                key={optIndex}
                                                className={`p-2 rounded ${isCorrectAnswer
                                                    ? 'bg-green-100 border border-green-300'
                                                    : isUserAnswer
                                                        ? 'bg-red-100 border border-red-300'
                                                        : 'bg-white'
                                                    }`}
                                            >
                                                <span className="text-sm">
                                                    {isCorrectAnswer && '✓ '}
                                                    {isUserAnswer && !isCorrectAnswer && '✗ '}
                                                    {option.text}
                                                </span>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center gap-4">
                <button
                    onClick={() => navigate('/')}
                    className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                >
                    Back to Dashboard
                </button>
                <button
                    onClick={() => navigate(`/test/${type}/${id}`)}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    Retake Test
                </button>
            </div>
        </div>
    )
}
