
import { useState } from 'react'
import {
    Box,
    Button,
    Flex,
    Heading,
    HStack,
    SimpleGrid,
    Stack,
    Text
} from '@chakra-ui/react'
import {
    LuPlus,
    LuUsers,
    LuMail,
    LuPhone
} from 'react-icons/lu'

import { useAuth } from '@/context/AuthContext'
import EmployeeFormDialog from '@/components/dialogs/EmployeeFormDialog'
import EmployeeTable from '@/components/Employees/EmployeeTable'
import { useEmployees } from '@/hooks/useEmployees'
import type { Employee, EmployeeFormValues } from '@/types/employee'

function SummaryCard({
    label,
    value,
    description,
    icon
}: {
    label: string
    value: number
    description: string
    icon: React.ReactNode
}) {
    return (
        <Flex
            bg="#191B18"
            borderWidth="1px"
            borderColor="#30352D"
            borderRadius="xl"
            p={4}
            align="center"
            gap={4}
            shadow="sm"
        >
            <Flex
                w="44px"
                h="44px"
                flexShrink={0}
                align="center"
                justify="center"
                bg="#303D25"
                color="#A3E635"
                borderRadius="lg"
                fontSize="xl"
            >
                {icon}
            </Flex>

            <Box>
                <Text fontSize="sm" color="#A0A69A">
                    {label}
                </Text>
                <Heading size="xl" color="#F3F5EF" mt={1}>
                    {value}
                </Heading>
                <Text fontSize="xs" color="#899184" mt={1}>
                    {description}
                </Text>
            </Box>
        </Flex>
    )
}

export default function Employees() {
    const { isAdmin } = useAuth()

    const {
        employees,
        addEmployee,
        updateEmployee,
        deleteEmployee
    } = useEmployees(isAdmin)

    const [dialogOpen, setDialogOpen] = useState(false)
    const [selected, setSelected] = useState<Employee | null>(null)

    const employeesWithEmail = employees.filter(
        employee => employee.email?.trim()
    ).length

    const employeesWithPhone = employees.filter(
        employee => employee.phone?.trim()
    ).length

    const handleAddClick = () => {
        setSelected(null)
        setDialogOpen(true)
    }

    const handleEditClick = (employee: Employee) => {
        setSelected(employee)
        setDialogOpen(true)
    }

    const handleSubmit = async (values: EmployeeFormValues) => {
        if (selected) {
            await updateEmployee(selected.id, values)
        } else {
            await addEmployee(values)
        }
    }

    return (
        <Stack w="100%" gap={6}>
            {/* Page Header */}
            <Flex
                justify="space-between"
                align={{ base: 'start', md: 'center' }}
                direction={{ base: 'column', md: 'row' }}
                gap={4}
            >
                <Box>
                    <Heading
                        size="2xl"
                        color="#F3F5EF"
                        fontWeight="bold"
                    >
                        Employees
                    </Heading>

                    <Text color="#A0A69A" fontSize="sm" mt={2}>
                        Manage and view employee information in your organization.
                    </Text>
                </Box>

                {isAdmin && (
                    <Button
                        bg="#A3E635"
                        color="#101110"
                        size="md"
                        fontWeight="bold"
                        _hover={{
                            bg: "#B7F34D",
                            transform: "translateY(-1px)"
                        }}
                        onClick={handleAddClick}
                    >
                        <LuPlus />
                        Add Employee
                    </Button>
                )}
            </Flex>

            {/* Employee Summary */}
            <SimpleGrid columns={{ base: 1, sm: 2, xl: 3 }} gap={4}>
                <SummaryCard
                    label="Total Employees"
                    value={employees.length}
                    description="Registered employee records"
                    icon={<LuUsers />}
                />

                <SummaryCard
                    label="Employees with Email"
                    value={employeesWithEmail}
                    description="Records with an email address"
                    icon={<LuMail />}
                />

                <SummaryCard
                    label="Employees with Phone"
                    value={employeesWithPhone}
                    description="Records with a phone number"
                    icon={<LuPhone />}
                />
            </SimpleGrid>

            {/* Employee Table */}
            <Box
                bg="#191B18"
                borderWidth="1px"
                borderColor="#30352D"
                borderRadius="xl"
                shadow="sm"
                overflow="hidden"
            >
                <Flex
                    px={{ base: 4, md: 5 }}
                    py={4}
                    justify="space-between"
                    align="center"
                    borderBottomWidth="1px"
                    borderColor="#30352D"
                    gap={3}
                    wrap="wrap"
                >
                    <HStack gap={3}>
                        <Box>
                            <Heading size="md" color="#F3F5EF">
                                Employee Records
                            </Heading>
                            <Text fontSize="xs" color="#899184" mt={1}>
                                {employees.length} employee record(s) available
                            </Text>
                        </Box>
                    </HStack>

                    <Text
                        fontSize="xs"
                        color="#A3E635"
                        bg="#28372E"
                        px={3}
                        py={1}
                        borderRadius="full"
                    >
                        {isAdmin ? 'Administrator View' : 'Employee View'}
                    </Text>
                </Flex>

                <Box p={{ base: 2, md: 4 }}>
                    <EmployeeTable
                        employees={employees}
                        onEdit={handleEditClick}
                        onDelete={deleteEmployee}
                    />
                </Box>
            </Box>

            {/* Employee Form Dialog */}
            {dialogOpen && (
                <EmployeeFormDialog
                    key={selected?.id ?? 'new'}
                    open={dialogOpen}
                    employee={selected}
                    onClose={() => setDialogOpen(false)}
                    onSubmit={handleSubmit}
                />
            )}
        </Stack>
    )
}
