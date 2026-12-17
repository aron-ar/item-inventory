// Crea un contexto para compartir información - Accede a la información de un contexto - Ejecuta efectos secundarios, como solicitudes al backend - Crea y administrar estados
import { createContext, useContext, useEffect, useState } from 'react'
// Permite realizar solicitudes HTTP al backend
import { apiRequest } from '../api/apiClient'

const UserContext = createContext(null)

// Proporcionar los datos del contexto a los componentes que se encuentren dentro de é
export function UserProvider({ children }) {
    const [users, setUsers] = useState([])
    const [currentUser, setCurrentUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    // Carga usuarios al iniciar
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
        // Poner valores a los componentes descendientes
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
