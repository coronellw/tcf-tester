import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAtomValue } from 'jotai'
import { authTokenAtom } from '../store/auth'
import { api } from '../services/api'

export default function Dashboard() {
    const [tests, setTests] = useState({ written: [], oral: [] })
    const [loading, setLoading] = useState(true)
    const token = useAtomValue(authTokenAtom)

    useEffect(() => {
        const fetchTests = async () => {
            try {
                const data = await api.getTests(token)
                setTests(data)
            } catch (err) {
                console.error('Error fetching tests:', err)
            } finally {
                setLoading(false)
            }
        }

        if (token) {
            fetchTests()
        }
    }, [token])


    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-xl">Loading tests...</div>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-4xl font-bold text-center mb-12 text-gray-800">
                TCF Canada Test Viewer
            </h1>

            {/* Written Tests */}
            <section className="mb-12">
                <h2 className="text-3xl font-semibold mb-6 text-gray-700">
                    Compréhension Écrite ({tests.written.length} tests)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {tests.written.map(test => (
                        <Link
                            key={test.id}
                            to={`/test/${test.type}/${test.id}`}
                            className="block p-6 bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow border-l-4 border-blue-500"
                        >
                            <h3 className="text-xl font-semibold mb-2 text-gray-800">
                                {test.name}
                            </h3>
                            <p className="text-gray-600">
                                {test.questionCount} questions
                            </p>
                            <div className="mt-4 text-blue-600 font-medium">
                                Start Test →
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Oral Tests */}
            <section>
                <h2 className="text-3xl font-semibold mb-6 text-gray-700">
                    Compréhension Orale ({tests.oral.length} tests)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {tests.oral.map(test => (
                        <Link
                            key={test.id}
                            to={`/test/${test.type}/${test.id}`}
                            className="block p-6 bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow border-l-4 border-green-500"
                        >
                            <h3 className="text-xl font-semibold mb-2 text-gray-800">
                                {test.name}
                            </h3>
                            <p className="text-gray-600">
                                {test.questionCount} questions
                            </p>
                            <div className="mt-4 text-green-600 font-medium">
                                Start Test →
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </div>
    )
}
