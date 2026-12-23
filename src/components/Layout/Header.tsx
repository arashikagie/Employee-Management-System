
import { useState } from 'react'
import {
    Box,
    Button,
    Flex,
    HStack,
    Text,
} from '@chakra-ui/react'
import {
    BiLogOut,
    BiGridAlt,
    BiGroup,
    BiUser,
} from 'react-icons/bi'
import { useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '@/utils/supabase'
import { useAuth } from '@/context/AuthContext'

const NAV_ITEMS = [
    {
        label: 'Dashboard',
        path: '/dashboard',
        icon: BiGridAlt,
    },
    {
        label: 'Employees',
        path: '/employees',
        icon: BiGroup,
    },
    {
        label: 'Users',
        path: '/users',
        icon: BiUser,
        adminOnly: true,
    },
]

export default function Header() {
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const { isAdmin } = useAuth()
    const [isLoading, setIsLoading] = useState(false)

    const handleLogout = async () => {
        setIsLoading(true)

        const { error } = await supabase.auth.signOut()

        setIsLoading(false)

        if (error) {
            console.error('Logout failed:', error.message)
            return
        }

        navigate('/login', { replace: true })
    }

    return (
        <Box
            as="header"
            w="100%"
            bg="#191B18"
            color="#F3F5EF"
            borderBottom="1px solid"
            borderColor="#30352D"
            position="sticky"
            top="0"
            zIndex="100"
            boxShadow="0 4px 20px rgba(0, 0, 0, 0.18)"
        >
            <Flex
                maxW="1600px"
                mx="auto"
                minH="76px"
                px={{ base: 4, md: 8, lg: 10 }}
                py={3}
                align="center"
                justify="space-between"
                gap={4}
                flexWrap="wrap"
            >
                {/* EMS Branding */}
                <HStack gap={3}>
                    <Flex
                        w="44px"
                        h="44px"
                        flexShrink={0}
                        align="center"
                        justify="center"
                        borderRadius="lg"
                        bg="#A3E635"
                        color="#101110"
                        fontWeight="800"
                        fontSize="sm"
                        letterSpacing="tight"
                        boxShadow="0 0 18px rgba(163, 230, 53, 0.12)"
                    >
                        EMS
                    </Flex>

                    <Box>
                        <Text
                            fontSize="sm"
                            fontWeight="700"
                            color="#F3F5EF"
                            lineHeight="short"
                        >
                            Employee Management
                        </Text>

                        <Text
                            fontSize="xs"
                            color="#899184"
                            letterSpacing="0.08em"
                        >
                            MANAGEMENT SYSTEM
                        </Text>
                    </Box>
                </HStack>

                {/* Navigation */}
                <Flex
                    align="center"
                    gap={2}
                    flexWrap="wrap"
                    order={{ base: 3, md: 2 }}
                    w={{ base: '100%', md: 'auto' }}
                >
                    {NAV_ITEMS
                        .filter(item => !item.adminOnly || isAdmin)
                        .map(item => {
                            const isActive = pathname === item.path
                            const Icon = item.icon

                            return (
                                <Button
                                    key={item.path}
                                    size="sm"
                                    h="40px"
                                    px={4}
                                    borderRadius="lg"
                                    bg={isActive ? '#A3E635' : 'transparent'}
                                    color={isActive ? '#101110' : '#A0A69A'}
                                    fontWeight={isActive ? '700' : '500'}
                                    _hover={{
                                        bg: isActive
                                            ? '#B8F45A'
                                            : '#282D24',
                                        color: isActive
                                            ? '#101110'
                                            : '#F3F5EF',
                                    }}
                                    onClick={() => navigate(item.path)}
                                >
                                    <Icon size={17} />
                                    {item.label}
                                </Button>
                            )
                        })}
                </Flex>

                {/* Account Information */}
                <HStack
                    gap={3}
                    order={{ base: 2, md: 3 }}
                    ml={{ base: 'auto', md: 0 }}
                >
                    <Flex
                        w="38px"
                        h="38px"
                        borderRadius="full"
                        bg="#282D24"
                        border="1px solid"
                        borderColor="#414A38"
                        align="center"
                        justify="center"
                        color="#A3E635"
                    >
                        {isAdmin ? (
                            <BiUser size={19} />
                        ) : (
                            <BiGroup size={19} />
                        )}
                    </Flex>

                    <Box display={{ base: 'none', sm: 'block' }}>
                        <Text
                            fontSize="xs"
                            fontWeight="600"
                            color="#F3F5EF"
                        >
                            {isAdmin ? 'Administrator' : 'Employee'}
                        </Text>

                        <Text
                            fontSize="xs"
                            color="#899184"
                        >
                            Account
                        </Text>
                    </Box>

                    <Button
                        size="sm"
                        h="38px"
                        px={3}
                        borderRadius="lg"
                        bg="#222520"
                        color="#C2C9BA"
                        border="1px solid"
                        borderColor="#373D32"
                        _hover={{
                            bg: "#382421",
                            color: "#FCA5A5",
                            borderColor: "#75413B",
                        }}
                        onClick={handleLogout}
                        loading={isLoading}
                        disabled={isLoading}
                    >
                        <BiLogOut size={17} />
                        <Box display={{ base: 'none', sm: 'inline' }}>
                            Log out
                        </Box>
                    </Button>
                </HStack>
            </Flex>
        </Box>
    )
}
