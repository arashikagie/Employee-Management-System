
import { useEffect, useState } from 'react'
import {
    USER_TABLE,
    type AppUser,
    type UserFormValues
} from '@/types/user'
import { notifyTransaction } from '@/utils/notify'
import { supabase } from '@/utils/supabase'

const sortByFullName = (list: AppUser[]) =>
    [...list].sort((a, b) =>
        a.full_name.localeCompare(b.full_name)
    )

export function useUsers() {
    const [users, setUsers] = useState<AppUser[]>([])
    const [loading, setLoading] = useState(true)

    // ==========================================
    // FETCH USERS
    // ==========================================

    useEffect(() => {
        let active = true

        const fetchUsers = async () => {
            const { data, error } = await supabase
                .from(USER_TABLE)
                .select('*')
                .order('full_name', { ascending: true })

            if (!active) return

            if (error) {
                console.error('Failed to load users:', error.message)
            } else {
                setUsers(sortByFullName(data as AppUser[]))
            }

            setLoading(false)
        }

        void fetchUsers()

        return () => {
            active = false
        }
    }, [])

    // ==========================================
    // INVITE NEW USER
    // ==========================================

    const addUser = async (values: UserFormValues): Promise<void> => {
        try {
            const {
                data: sessionData,
                error: sessionError
            } = await supabase.auth.getSession()

            if (sessionError) throw sessionError

            const accessToken = sessionData.session?.access_token

            if (!accessToken) {
                throw new Error(
                    'Your session has expired. Please log in again.'
                )
            }

            const { data, error } = await supabase.functions.invoke<{
                success: boolean
                message: string
                user: AppUser
                error?: string
            }>('user-secure', {
                body: {
                    full_name: values.full_name.trim(),
                    email: values.email.trim().toLowerCase(),
                    is_admin: values.is_admin
                },
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            })

            if (error) throw error

            if (!data?.success || !data.user) {
                throw new Error(
                    data?.error ?? 'Failed to send user invitation.'
                )
            }

            setUsers(prev => {
                const updated = [
                    ...prev.filter(user => user.id !== data.user.id),
                    data.user
                ]

                return sortByFullName(updated)
            })

            notifyTransaction(
                true,
                'Invitation sent',
                'The user invitation was sent successfully.'
            )

        } catch (error) {
            console.error('Failed to invite user:', error)

            const message =
                error instanceof Error
                    ? error.message
                    : 'An unexpected error occurred.'

            notifyTransaction(
                false,
                'Invitation failed',
                message
            )

            throw error
        }
    }

    return {
        users,
        loading,
        addUser
    }
}
