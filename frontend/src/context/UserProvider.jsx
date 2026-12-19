// Crea un contexto para compartir información - Accede a la información de un contexto - Ejecuta efectos secundarios, como solicitudes al backend - Crea y administrar estados
import { useEffect, useState } from 'react'
import { UserContext } from './userContext.js'
// Permite realizar solicitudes HTTP al backend
import { apiRequest } from '../api/apiClient'

// Proporcionar los datos del contexto a los componentes que se encuentren dentro de é
export function UserProvider({ children }) {
    const [users, setUsers] = useState([])
    const [currentUser, setCurrentUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    // Carga usuarios al iniciar
    useEffect(() => {
        let ignore = false
        async function loadUsers() {
            try {
                const data = await apiRequest('/users')
                if (ignore) return
                setUsers(data)
                const selectedId = sessionStorage.getItem('inventory-demo-user')
                setCurrentUser(data.find(user => user.id === selectedId) || null)
            } catch (err) {
                if (!ignore) setError(err.message)
            } finally {
                if (!ignore) setLoading(false)
            }
        }

        loadUsers()
        return () => { ignore = true }
    }, [])

    function selectUser(user) {
        setCurrentUser(user)
        if (user) sessionStorage.setItem('inventory-demo-user', user.id)
        else sessionStorage.removeItem('inventory-demo-user')
    }

    return (
        // Poner valores a los componentes descendientes
        <UserContext.Provider
            value={{
                users,
                currentUser,
                setCurrentUser: selectUser,
                addUser: user => setUsers(previous => [...previous, user]),
                loading,
                error,
            }}
        >
            {children}
        </UserContext.Provider>
    )
}

