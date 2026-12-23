
import { useMemo } from 'react'
import {
    Box,
    Button,
    Flex,
    Heading,
    HStack,
    SimpleGrid,
    Spinner,
    Stack,
    Text
} from '@chakra-ui/react'
import {
    BiGroup,
    BiBuilding,
    BiCalendarCheck,
    BiArrowToRight,
    BiUserPlus,
    BiGridAlt,
    BiEnvelope,
    BiPhone
} from 'react-icons/bi'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useEmployees } from '@/hooks/useEmployees'

function StatCard({
    title,
    value,
    description,
    icon,
    iconBg,
    iconColor
}: {
    title: string
    value: number
    description: string
    icon: React.ReactNode
    iconBg: string
    iconColor: string
}) {
    return (
        <Box
            bg="#191B18"
            border="1px solid"
            borderColor="#30352D"
            borderRadius="xl"
            p={{ base: 4, md: 5 }}
            shadow="0 4px 18px rgba(0, 0, 0, 0.12)"
            transition="all 0.2s ease"
            _hover={{
                transform: 'translateY(-3px)',
                shadow: '0 10px 25px rgba(0, 0, 0, 0.22)',
                borderColor: '#566344'
            }}
        >
            <Flex justify="space-between" align="start" gap={3}>
                <Box>
                    <Text fontSize="sm" fontWeight="600" color="#A0A69A">
                        {title}
                    </Text>

                    <Heading
                        fontSize={{ base: '2xl', md: '3xl' }}
                        color="#F3F5EF"
                        mt="3"
                        fontWeight="700"
                    >
                        {value}
                    </Heading>

                    <Text fontSize="xs" color="#899184" mt="2">
                        {description}
                    </Text>
                </Box>

                <Flex
                    w="48px"
                    h="48px"
                    flexShrink={0}
                    bg={iconBg}
                    color={iconColor}
                    borderRadius="lg"
                    align="center"
                    justify="center"
                    fontSize="xl"
                >
                    {icon}
                </Flex>
            </Flex>
        </Box>
    )
}

function SectionHeading({
    title,
    description
}: {
    title: string
    description: string
}) {
    return (
        <Box mb="5">
            <Heading fontSize="md" fontWeight="700" color="#F3F5EF">
                {title}
            </Heading>

            <Text fontSize="sm" color="#899184" mt="1">
                {description}
            </Text>
        </Box>
    )
}

export default function Dashboard() {
    const navigate = useNavigate()
    const { isAdmin } = useAuth()
    const { employees, loading } = useEmployees(isAdmin)

    const dashboardData = useMemo(() => {
        const employeesWithEmail = employees.filter(
            employee => employee.email?.trim()
        ).length

        const employeesWithPhone = employees.filter(
            employee => employee.phone?.trim()
        ).length

        const recentEmployees = [...employees]
            .filter(employee => employee.created_at)
            .sort((a, b) =>
                new Date(b.created_at!).getTime() -
                new Date(a.created_at!).getTime()
            )
            .slice(0, 5)

        const now = Date.now()
        const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000

        const recentlyAdded = employees.filter(employee => {
            if (!employee.created_at) return false

            const createdAt = new Date(employee.created_at).getTime()

            return createdAt >= thirtyDaysAgo && createdAt <= now
        }).length

        return {
            employeesWithEmail,
            employeesWithPhone,
            recentEmployees,
            recentlyAdded
        }
    }, [employees])

    if (loading) {
        return (
            <Flex
                minH="350px"
                align="center"
                justify="center"
                gap={3}
                direction="column"
            >
                <Spinner size="xl" color="#A3E635" />

                <Text color="#A0A69A" fontSize="sm">
                    Loading dashboard information...
                </Text>
            </Flex>
        )
    }

    return (
        <Stack gap={{ base: 5, md: 7 }} w="100%">

            {/* Welcome Banner */}
            <Box
                position="relative"
                overflow="hidden"
                bg="#191B18"
                border="1px solid"
                borderColor="#30352D"
                borderRadius="xl"
                px={{ base: 5, md: 8 }}
                py={{ base: 7, md: 9 }}
                shadow="0 10px 30px rgba(0, 0, 0, 0.18)"
            >
                <Box
                    position="absolute"
                    w="230px"
                    h="230px"
                    borderRadius="full"
                    bg="#A3E635"
                    opacity="0.07"
                    filter="blur(2px)"
                    right="-55px"
                    top="-110px"
                />

                <Box
                    position="absolute"
                    w="150px"
                    h="150px"
                    borderRadius="full"
                    border="1px solid"
                    borderColor="#A3E635"
                    opacity="0.15"
                    right="90px"
                    bottom="-100px"
                />

                <Flex
                    position="relative"
                    zIndex={1}
                    justify="space-between"
                    align={{ base: 'start', md: 'center' }}
                    direction={{ base: 'column', md: 'row' }}
                    gap={5}
                >
                    <Box>
                        <HStack gap="2" mb="3" color="#A3E635">
                            <BiGridAlt size={17} />

                            <Text
                                fontSize="xs"
                                fontWeight="700"
                                letterSpacing="0.12em"
                                textTransform="uppercase"
                            >
                                Employee Management System
                            </Text>
                        </HStack>

                        <Heading
                            color="#F3F5EF"
                            fontSize={{ base: '2xl', md: '3xl' }}
                            fontWeight="700"
                            letterSpacing="-0.03em"
                        >
                            Welcome to your Dashboard
                        </Heading>

                        <Text
                            color="#A0A69A"
                            fontSize="sm"
                            mt="2"
                            maxW="520px"
                            lineHeight="1.7"
                        >
                            Manage employee information, monitor
                            organizational data, and access your
                            system features in one place.
                        </Text>
                    </Box>

                    <Button
                        bg="#A3E635"
                        color="#101110"
                        size="lg"
                        borderRadius="lg"
                        px="5"
                        flexShrink={0}
                        fontWeight="700"
                        _hover={{
                            bg: '#B8F45A',
                            transform: 'translateY(-2px)'
                        }}
                        transition="all 0.2s ease"
                        onClick={() => navigate('/employees')}
                    >
                        <BiGroup />
                        View Employees
                        <BiArrowToRight />
                    </Button>
                </Flex>
            </Box>

            {/* Organization Overview */}
            <Box>
                <Heading
                    fontSize="lg"
                    color="#F3F5EF"
                    fontWeight="700"
                >
                    Employee Overview
                </Heading>

                <Text color="#899184" fontSize="sm" mt="1">
                    A quick look at your employee records and information.
                </Text>
            </Box>

            {/* Statistics Cards */}
            <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} gap={4}>
                <StatCard
                    title="Total Employees"
                    value={employees.length}
                    description="Employee records"
                    icon={<BiGroup />}
                    iconBg="#303D25"
                    iconColor="#A3E635"
                />

                <StatCard
                    title="Employees with Email"
                    value={dashboardData.employeesWithEmail}
                    description="Records with an email address"
                    icon={<BiEnvelope />}
                    iconBg="#25363A"
                    iconColor="#7DD3C7"
                />

                <StatCard
                    title="Employees with Phone"
                    value={dashboardData.employeesWithPhone}
                    description="Records with a phone number"
                    icon={<BiPhone />}
                    iconBg="#28372E"
                    iconColor="#86D6A5"
                />

                <StatCard
                    title="Recently Added"
                    value={dashboardData.recentlyAdded}
                    description="Added within the last 30 days"
                    icon={<BiCalendarCheck />}
                    iconBg="#3B3323"
                    iconColor="#E9C46A"
                />
            </SimpleGrid>

            {/* Employee Overview and Quick Actions */}
            <SimpleGrid
                columns={{ base: 1, lg: 2 }}
                gap={5}
                alignItems="stretch"
            >
                {/* Employee Registration Overview */}
                <Box
                    bg="#191B18"
                    border="1px solid"
                    borderColor="#30352D"
                    borderRadius="xl"
                    p={{ base: 4, md: 6 }}
                    shadow="0 4px 18px rgba(0, 0, 0, 0.12)"
                >
                    <SectionHeading
                        title="Employee Registration Overview"
                        description="Availability of employee contact information"
                    />

                    <Stack gap={6}>
                        <Box>
                            <Flex justify="space-between" mb="2" gap={2}>
                                <Text
                                    fontSize="sm"
                                    fontWeight="600"
                                    color="#C2C9BA"
                                >
                                    Email Information
                                </Text>

                                <Text
                                    fontSize="sm"
                                    fontWeight="700"
                                    color="#F3F5EF"
                                >
                                    {dashboardData.employeesWithEmail} / {employees.length}
                                </Text>
                            </Flex>

                            <Box
                                h="10px"
                                bg="#30352D"
                                borderRadius="full"
                                overflow="hidden"
                            >
                                <Box
                                    h="100%"
                                    w={`${employees.length
                                        ? (dashboardData.employeesWithEmail / employees.length) * 100
                                        : 0}%`}
                                    bg="#A3E635"
                                    borderRadius="full"
                                    transition="width 0.4s ease"
                                />
                            </Box>
                        </Box>

                        <Box>
                            <Flex justify="space-between" mb="2" gap={2}>
                                <Text
                                    fontSize="sm"
                                    fontWeight="600"
                                    color="#C2C9BA"
                                >
                                    Phone Information
                                </Text>

                                <Text
                                    fontSize="sm"
                                    fontWeight="700"
                                    color="#F3F5EF"
                                >
                                    {dashboardData.employeesWithPhone} / {employees.length}
                                </Text>
                            </Flex>

                            <Box
                                h="10px"
                                bg="#30352D"
                                borderRadius="full"
                                overflow="hidden"
                            >
                                <Box
                                    h="100%"
                                    w={`${employees.length
                                        ? (dashboardData.employeesWithPhone / employees.length) * 100
                                        : 0}%`}
                                    bg="#7DD3C7"
                                    borderRadius="full"
                                    transition="width 0.4s ease"
                                />
                            </Box>
                        </Box>

                        <Box
                            bg="#222520"
                            border="1px solid"
                            borderColor="#30352D"
                            borderRadius="lg"
                            p={4}
                        >
                            <Text
                                fontSize="sm"
                                color="#F3F5EF"
                                fontWeight="600"
                            >
                                Employee Records Summary
                            </Text>

                            <Text
                                fontSize="xs"
                                color="#A0A69A"
                                mt="1"
                                lineHeight="1.7"
                            >
                                This overview tracks the availability of
                                email addresses and phone numbers in
                                registered employee records.
                            </Text>
                        </Box>
                    </Stack>
                </Box>

                {/* Quick Actions */}
                <Box
                    bg="#191B18"
                    border="1px solid"
                    borderColor="#30352D"
                    borderRadius="xl"
                    p={{ base: 4, md: 6 }}
                    shadow="0 4px 18px rgba(0, 0, 0, 0.12)"
                >
                    <SectionHeading
                        title="Quick Actions"
                        description="Quickly access system features"
                    />

                    <Stack gap={3}>
                        {/* Manage Employees */}
                        <Button
                            variant="outline"
                            justifyContent="space-between"
                            h="72px"
                            px="4"
                            borderColor="#30352D"
                            borderRadius="lg"
                            bg="#191B18"
                            whiteSpace="normal"
                            _hover={{
                                bg: '#222520',
                                borderColor: '#566344'
                            }}
                            onClick={() => navigate('/employees')}
                        >
                            <HStack gap={3}>
                                <Flex
                                    w="42px"
                                    h="42px"
                                    flexShrink={0}
                                    bg="#303D25"
                                    color="#A3E635"
                                    align="center"
                                    justify="center"
                                    borderRadius="lg"
                                    fontSize="xl"
                                >
                                    <BiGroup />
                                </Flex>

                                <Box textAlign="left">
                                    <Text
                                        color="#F3F5EF"
                                        fontWeight="700"
                                        fontSize="sm"
                                    >
                                        Manage Employees
                                    </Text>

                                    <Text
                                        color="#899184"
                                        fontSize="xs"
                                        fontWeight="400"
                                        mt="1"
                                    >
                                        View employee records
                                    </Text>
                                </Box>
                            </HStack>

                            <Box color="#A3E635" flexShrink={0}>
                                <BiArrowToRight size={20} />
                            </Box>
                        </Button>

                        {isAdmin && (
                            <>
                                {/* Add Employee */}
                                <Button
                                    variant="outline"
                                    justifyContent="space-between"
                                    h="72px"
                                    px="4"
                                    borderColor="#30352D"
                                    borderRadius="lg"
                                    bg="#191B18"
                                    whiteSpace="normal"
                                    _hover={{
                                        bg: '#222520',
                                        borderColor: '#566344'
                                    }}
                                    onClick={() => navigate('/employees')}
                                >
                                    <HStack gap={3}>
                                        <Flex
                                            w="42px"
                                            h="42px"
                                            flexShrink={0}
                                            bg="#28372E"
                                            color="#86D6A5"
                                            align="center"
                                            justify="center"
                                            borderRadius="lg"
                                            fontSize="xl"
                                        >
                                            <BiUserPlus />
                                        </Flex>

                                        <Box textAlign="left">
                                            <Text
                                                color="#F3F5EF"
                                                fontWeight="700"
                                                fontSize="sm"
                                            >
                                                Add Employee
                                            </Text>

                                            <Text
                                                color="#899184"
                                                fontSize="xs"
                                                fontWeight="400"
                                                mt="1"
                                            >
                                                Open employee management
                                            </Text>
                                        </Box>
                                    </HStack>

                                    <Box color="#A3E635" flexShrink={0}>
                                        <BiArrowToRight size={20} />
                                    </Box>
                                </Button>

                                {/* Manage Users */}
                                <Button
                                    variant="outline"
                                    justifyContent="space-between"
                                    h="72px"
                                    px="4"
                                    borderColor="#30352D"
                                    borderRadius="lg"
                                    bg="#191B18"
                                    whiteSpace="normal"
                                    _hover={{
                                        bg: '#222520',
                                        borderColor: '#566344'
                                    }}
                                    onClick={() => navigate('/users')}
                                >
                                    <HStack gap={3}>
                                        <Flex
                                            w="42px"
                                            h="42px"
                                            flexShrink={0}
                                            bg="#3B3323"
                                            color="#E9C46A"
                                            align="center"
                                            justify="center"
                                            borderRadius="lg"
                                            fontSize="xl"
                                        >
                                            <BiBuilding />
                                        </Flex>

                                        <Box textAlign="left">
                                            <Text
                                                color="#F3F5EF"
                                                fontWeight="700"
                                                fontSize="sm"
                                            >
                                                Manage Users
                                            </Text>

                                            <Text
                                                color="#899184"
                                                fontSize="xs"
                                                fontWeight="400"
                                                mt="1"
                                            >
                                                Manage system accounts
                                            </Text>
                                        </Box>
                                    </HStack>

                                    <Box color="#A3E635" flexShrink={0}>
                                        <BiArrowToRight size={20} />
                                    </Box>
                                </Button>
                            </>
                        )}
                    </Stack>
                </Box>
            </SimpleGrid>

            {/* Recently Added Employees */}
            <Box
                bg="#191B18"
                border="1px solid"
                borderColor="#30352D"
                borderRadius="xl"
                p={{ base: 4, md: 6 }}
                shadow="0 4px 18px rgba(0, 0, 0, 0.12)"
            >
                <Flex
                    justify="space-between"
                    align="center"
                    mb="5"
                    gap={3}
                >
                    <Box>
                        <Heading
                            fontSize="md"
                            color="#F3F5EF"
                            fontWeight="700"
                        >
                            Recently Added Employees
                        </Heading>

                        <Text color="#899184" fontSize="sm" mt="1">
                            Latest employee records
                        </Text>
                    </Box>

                    <Button
                        size="sm"
                        variant="ghost"
                        color="#A3E635"
                        flexShrink={0}
                        _hover={{ bg: '#303D25' }}
                        onClick={() => navigate('/employees')}
                    >
                        View All
                        <BiArrowToRight />
                    </Button>
                </Flex>

                {dashboardData.recentEmployees.length === 0 ? (
                    <Box
                        textAlign="center"
                        py="10"
                        bg="#222520"
                        borderRadius="lg"
                    >
                        <Flex
                            w="52px"
                            h="52px"
                            mx="auto"
                            align="center"
                            justify="center"
                            bg="#303D25"
                            color="#A3E635"
                            borderRadius="lg"
                            fontSize="2xl"
                        >
                            <BiGroup />
                        </Flex>

                        <Text
                            color="#F3F5EF"
                            fontWeight="600"
                            mt="3"
                        >
                            No recent employee records
                        </Text>

                        <Text color="#A0A69A" fontSize="sm" mt="1">
                            New employee records will appear here.
                        </Text>
                    </Box>
                ) : (
                    <Stack gap={0}>
                        {dashboardData.recentEmployees.map(
                            (employee, index) => (
                                <Flex
                                    key={employee.id}
                                    py="4"
                                    borderBottomWidth={
                                        index === dashboardData.recentEmployees.length - 1
                                            ? '0'
                                            : '1px'
                                    }
                                    borderColor="#30352D"
                                    justify="space-between"
                                    align="center"
                                    gap={3}
                                    flexWrap="wrap"
                                >
                                    <HStack gap={3}>
                                        <Flex
                                            w="42px"
                                            h="42px"
                                            flexShrink={0}
                                            align="center"
                                            justify="center"
                                            bg="#303D25"
                                            color="#A3E635"
                                            borderRadius="lg"
                                            fontWeight="700"
                                            fontSize="sm"
                                        >
                                            {employee.f_name?.charAt(0)?.toUpperCase() || 'E'}
                                            {employee.l_name?.charAt(0)?.toUpperCase() || ''}
                                        </Flex>

                                        <Box>
                                            <Text
                                                fontSize="sm"
                                                fontWeight="700"
                                                color="#F3F5EF"
                                            >
                                                {[
                                                    employee.f_name,
                                                    employee.m_name,
                                                    employee.l_name,
                                                    employee.ext_name
                                                ].filter(Boolean).join(' ')}
                                            </Text>

                                            <Text
                                                fontSize="xs"
                                                color="#A0A69A"
                                                mt="1"
                                            >
                                                {employee.email || 'No email available'}
                                            </Text>
                                        </Box>
                                    </HStack>

                                    <Box textAlign="right">
                                        <Text
                                            fontSize="xs"
                                            fontWeight="600"
                                            color="#C2C9BA"
                                        >
                                            {employee.phone || 'No phone available'}
                                        </Text>

                                        <Text
                                            fontSize="xs"
                                            color="#899184"
                                            mt="1"
                                        >
                                            {employee.created_at
                                                ? new Date(employee.created_at).toLocaleDateString()
                                                : 'Date unavailable'}
                                        </Text>
                                    </Box>
                                </Flex>
                            )
                        )}
                    </Stack>
                )}
            </Box>
        </Stack>
    )
}
