import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import TestRunner from './pages/TestRunner'
import Results from './pages/Results'
import Admin from './pages/Admin'
import Settings from './pages/Settings'
import Login from './pages/Login'
import RequireAuth from './components/RequireAuth'

function App() {
    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <Routes>
                <Route path="/login" element={<Login />} />

                {/* Protected Routes */}
                <Route path="/" element={
                    <RequireAuth>
                        <Dashboard />
                    </RequireAuth>
                } />
                <Route path="/test/:type/:id" element={
                    <RequireAuth>
                        <TestRunner />
                    </RequireAuth>
                } />
                <Route path="/results" element={
                    <RequireAuth>
                        <Results />
                    </RequireAuth>
                } />
                <Route path="/settings" element={
                    <RequireAuth>
                        <Settings />
                    </RequireAuth>
                } />
                <Route path="/admin" element={
                    <RequireAuth>
                        <Admin />
                    </RequireAuth>
                } />

                <Route path="*" element={<Dashboard />} />
            </Routes>
        </div>
    )
}


export default App
