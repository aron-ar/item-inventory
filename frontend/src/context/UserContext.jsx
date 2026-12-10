
import { createContext, useContext, useEffect, useState } from 'react'
import { apiRequest } from '../api/apiClient'

const UserContext = createContext(null)

export function UserProvider({ children }) {
    const [users, setUsers] = useState([])
    const [currentUser, setCurrentUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        async function loadUsers() {
            try {
                const data = await apiRequest('/users')
                setUsers(data)
                setCurrentUser(data[0] || null)
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        loadUsers()
    }, [])

    return (
        <UserContext.Provider
            value={{
                users,
                currentUser,
                setCurrentUser,
                loading,
                error,
            }}
        >
            {children}
        </UserContext.Provider>
    )
}

export function useUser() {
    const context = useContext(UserContext)

    if (!context) {
        throw new Error('useUser must be used within a UserProvider.')
    }

    return context
}
