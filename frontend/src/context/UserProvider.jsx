// Crea un contexto para compartir información - Accede a la información de un contexto - Ejecuta efectos secundarios, como solicitudes al backend - Crea y administrar estados
import { useCallback, useEffect, useState } from 'react'
import { UserContext } from './userContext.js'
import {
    deactivateAccount as deactivateAccountRequest,
    getCurrentAccount,
    getUserDirectory,
    loginAccount,
    logoutAccount,
    reactivateAccount,
    registerAccount,
    updateAccountProfile,
} from '../services/userService'

// Proporcionar los datos del contexto a los componentes que se encuentren dentro de é
export function UserProvider({ children }) {
    const [users, setUsers] = useState([])
    const [currentUser, setCurrentUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [authMessage, setAuthMessage] = useState('')

    useEffect(() => {
        let ignore = false
        async function loadAccount() {
            try {
                const user = await getCurrentAccount()
                if (ignore) return
                setCurrentUser(user)
                setUsers(await getUserDirectory())
            } catch (err) {
                if (!ignore && err.status !== 401) setError(err.message)
            } finally {
                if (!ignore) setLoading(false)
            }
        }

        loadAccount()
        return () => { ignore = true }
    }, [])

    const handleExpiredSession = useCallback(() => {
        setCurrentUser(null)
        setUsers([])
        setError(null)
        setAuthMessage('Your session expired. Please sign in again.')
    }, [])

    useEffect(() => {
        window.addEventListener('auth:expired', handleExpiredSession)
        return () => window.removeEventListener('auth:expired', handleExpiredSession)
    }, [handleExpiredSession])

    async function signIn(credentials) {
        const user = await loginAccount(credentials)
        setCurrentUser(user)
        setUsers(await getUserDirectory())
        setError(null)
        setAuthMessage('')
        return user
    }

    async function signUp(accountData) {
        const user = await registerAccount(accountData)
        setCurrentUser(user)
        setUsers(await getUserDirectory())
        setError(null)
        setAuthMessage('')
        return user
    }

    async function reactivate(credentials) {
        const user = await reactivateAccount(credentials)
        setCurrentUser(user)
        setUsers(await getUserDirectory())
        setError(null)
        setAuthMessage('')
        return user
    }

    async function signOut() {
        await logoutAccount()
        setCurrentUser(null)
        setUsers([])
        setAuthMessage('')
    }

    async function updateProfile(profile) {
        const user = await updateAccountProfile(profile)
        setCurrentUser(user)
        return user
    }

    async function deactivate() {
        await deactivateAccountRequest()
        setCurrentUser(null)
        setUsers([])
        setAuthMessage('')
    }

    return (
        // Poner valores a los componentes descendientes
        <UserContext.Provider
            value={{
                users,
                currentUser,
                login: signIn,
                register: signUp,
                reactivate,
                logout: signOut,
                updateProfile,
                deactivate,
                loading,
                error,
                authMessage,
            }}
        >
            {children}
        </UserContext.Provider>
    )
}

