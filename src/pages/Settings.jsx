import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserDataService } from '../services/UserDataService';

export default function Settings() {
    const navigate = useNavigate();
    const [settings, setSettings] = useState({ difficulty: 'normal' });
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [fetchedSettings, fetchedResults] = await Promise.all([
                UserDataService.getSettings(),
                UserDataService.getResults()
            ]);
            setSettings(fetchedSettings);
            setResults(fetchedResults);
        } catch (error) {
            console.error('Error loading user data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDifficultyChange = async (e) => {
        const newDifficulty = e.target.value;
        const updatedSettings = await UserDataService.saveSettings({ difficulty: newDifficulty });
        setSettings(updatedSettings);
    };

    const handleClearData = async () => {
        if (window.confirm('Are you sure you want to clear all your data? This cannot be undone.')) {
            await UserDataService.clearData();
            loadData(); // Reload to reset state
        }
    };

    if (loading) {
        return <div className="p-8 text-center">Loading settings...</div>;
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Settings & History</h1>

            {/* Preferences Section */}
            <section className="bg-white rounded-lg shadow-md p-6 mb-8">
                <h2 className="text-xl font-semibold text-gray-700 mb-4">Preferences</h2>

                <div className="mb-4">
                    <label className="block text-gray-700 font-medium mb-2">
                        Difficulty Level
                    </label>
                    <select
                        value={settings.difficulty}
                        onChange={handleDifficultyChange}
                        className="w-full md:w-64 p-2 border border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    >
                        <option value="normal">Normal</option>
                        <option value="hard">Hard (No Audio Replay)</option>
                    </select>
                    <p className="text-sm text-gray-500 mt-1">
                        Adjusts the testing experience.
                    </p>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-200">
                    <button
                        onClick={handleClearData}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                        Clear All Data
                    </button>
                </div>
            </section>

            {/* History Section */}
            <section className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-700 mb-4">Test History</h2>

                {results.length === 0 ? (
                    <p className="text-gray-500 italic">No tests taken yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Test</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {results.map((result) => (
                                    <tr key={result.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(result.date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {result.testName}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${result.score >= 70 ? 'bg-green-100 text-green-800' :
                                                result.score >= 50 ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-red-100 text-red-800'
                                                }`}>
                                                {result.score.toFixed(1)}%
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                            {result.type}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <button
                                                onClick={() => navigate('/results', {
                                                    state: {
                                                        answers: result.answers,
                                                        type: result.type,
                                                        id: result.testId || result.testName?.replace('Test ', 'test_')
                                                    }
                                                })}
                                                disabled={!result.answers}
                                                className={`text-blue-600 hover:text-blue-900 font-medium ${!result.answers ? 'opacity-50 cursor-not-allowed' : ''}`}
                                            >
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}
