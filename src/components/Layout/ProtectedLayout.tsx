
import { useEffect, useState } from 'react'
import { Box, Flex, Spinner, Text } from '@chakra-ui/react'
import { Navigate, Outlet } from 'react-router-dom'
import Header from '@/components/Layout/Header'
import { supabase } from '@/utils/supabase'
import { AuthContext } from '@/context/AuthContext'

export default function ProtectedLayout() {
    const [loading, setLoading] = useState(true)
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [isAdmin, setIsAdmin] = useState(false)

    useEffect(() => {
        let mounted = true
        let requestId = 0
        let authChangeTimer: ReturnType<typeof setTimeout> | undefined

        const checkUser = async () => {
            const currentRequest = ++requestId

            try {
                const {
                    data: { session },
                    error: sessionError
                } = await supabase.auth.getSession()

                if (sessionError) {
                    console.error('Session Error:', sessionError.message)
                    throw sessionError
                }

                if (!session) {
                    if (mounted && currentRequest === requestId) {
                        setIsAuthenticated(false)
                        setIsAdmin(false)
                        setLoading(false)
                    }
                    return
                }

                const { data, error } = await supabase
                    .from('ems-users')
                    .select('is_admin')
                    .eq('id', session.user.id)
                    .maybeSingle()

                console.log('Logged-in User ID:', session.user.id)
                console.log('Admin Profile:', data)
                console.log('Profile Error:', error)

                if (!mounted || currentRequest !== requestId) return

                if (error) {
                    console.error(
                        'Failed to retrieve user profile:',
                        error.message
                    )

                    setIsAuthenticated(true)
                    setIsAdmin(false)
                    setLoading(false)
                    return
                }

                if (!data) {
                    console.error(
                        'No user profile found in ems-users for:',
                        session.user.id
                    )

                    setIsAuthenticated(true)
                    setIsAdmin(false)
                    setLoading(false)
                    return
                }

                setIsAuthenticated(true)
                setIsAdmin(data.is_admin === true)
                setLoading(false)

            } catch (error) {
                console.error('Authentication Check Failed:', error)

                if (mounted && currentRequest === requestId) {
                    setIsAuthenticated(false)
                    setIsAdmin(false)
                    setLoading(false)
                }
            }
        }

        void checkUser()

        const {
            data: { subscription }
        } = supabase.auth.onAuthStateChange(() => {
            authChangeTimer = setTimeout(() => {
                void checkUser()
            }, 0)
        })

        return () => {
            mounted = false
            requestId++

            if (authChangeTimer) {
                clearTimeout(authChangeTimer)
            }

            subscription.unsubscribe()
        }
    }, [])

    // Loading screen
    if (loading) {
        return (
            <Flex
                minH="100dvh"
                align="center"
                justify="center"
                bg="#101110"
                direction="column"
                gap={4}
            >
                <Flex
                    w="58px"
                    h="58px"
                    align="center"
                    justify="center"
                    borderRadius="xl"
                    bg="#A3E635"
                    color="#101110"
                    fontWeight="800"
                    fontSize="lg"
                    letterSpacing="tight"
                    boxShadow="0 0 24px rgba(163, 230, 53, 0.15)"
                >
                    EMS
                </Flex>

                <Spinner
                    size="lg"
                    color="#A3E635"
                    borderWidth="3px"
                />

                <Text
                    fontSize="sm"
                    color="#A0A69A"
                    fontWeight="500"
                    letterSpacing="wide"
                >
                    Loading your workspace...
                </Text>
            </Flex>
        )
    }

    // Redirect unauthenticated users to login
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    return (
        <AuthContext.Provider value={{ isAdmin }}>
            <Flex
                direction="column"
                minH="100dvh"
                w="100%"
                bg="#101110"
                color="#F3F5EF"
            >
                <Header />

                <Box
                    as="main"
                    flex="1"
                    w="100%"
                    maxW="1600px"
                    mx="auto"
                    px={{
                        base: 4,
                        sm: 5,
                        md: 8,
                        lg: 10,
                    }}
                    py={{
                        base: 6,
                        md: 8,
                        lg: 10,
                    }}
                >
                    <Outlet context={{ isAdmin }} />
                </Box>

                <Box
                    as="footer"
                    w="100%"
                    textAlign="center"
                    py={4}
                    px={4}
                    color="#777F72"
                    fontSize="xs"
                    borderTopWidth="1px"
                    borderColor="#30352D"
                    bg="#191B18"
                >
                    © {new Date().getFullYear()} Employee Management System.
                    All rights reserved.
                </Box>
            </Flex>
        </AuthContext.Provider>
    )
}
