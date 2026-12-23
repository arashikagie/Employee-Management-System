
import { Button, HStack, Table, Text, Box } from '@chakra-ui/react'
import { LuPencil, LuTrash2 } from 'react-icons/lu'
import { EMPLOYEE_FIELDS, type Employee } from '@/types/employee'
import { useAuth } from '@/context/AuthContext'

interface EmployeeTableProps {
    employees: Employee[]
    onEdit: (employee: Employee) => void
    onDelete: (id: string) => void
}

export default function EmployeeTable({
    employees,
    onEdit,
    onDelete
}: EmployeeTableProps) {
    const { isAdmin } = useAuth()

    const visibleFields = isAdmin
        ? EMPLOYEE_FIELDS
        : EMPLOYEE_FIELDS.filter(
            field =>
                !['email', 'phone'].includes(field.key)
        )

    if (employees.length === 0) {
        return (
            <Box
                py="3rem"
                px="1rem"
                textAlign="center"
                bg="#191B18"
                border="1px solid"
                borderColor="#30352D"
                borderRadius="xl"
            >
                <Text
                    fontSize="sm"
                    fontWeight="600"
                    color="#F3F5EF"
                    mb="1"
                >
                    No employees found
                </Text>
                <Text fontSize="xs" color="#899184">
                    Employee records will appear here once available.
                </Text>
            </Box>
        )
    }

    return (
        <Table.ScrollArea
            border="1px solid"
            borderColor="#30352D"
            borderRadius="xl"
            bg="#191B18"
            shadow="0 4px 18px rgba(0, 0, 0, 0.15)"
        >
            <Table.Root size={{ base: 'sm', md: 'md' }} interactive>
                <Table.Header>
                    <Table.Row bg="#222520">
                        {visibleFields.map(col => (
                            <Table.ColumnHeader
                                key={col.key}
                                whiteSpace="nowrap"
                                fontSize="xs"
                                fontWeight="700"
                                color="#A3E635"
                                textTransform="uppercase"
                                letterSpacing="0.04em"
                                py="4"
                                borderColor="#30352D"
                            >
                                {col.label}
                            </Table.ColumnHeader>
                        ))}

                        {isAdmin && (
                            <Table.ColumnHeader
                                textAlign="right"
                                whiteSpace="nowrap"
                                fontSize="xs"
                                fontWeight="700"
                                color="#A3E635"
                                textTransform="uppercase"
                                letterSpacing="0.04em"
                                py="4"
                                borderColor="#30352D"
                            >
                                Actions
                            </Table.ColumnHeader>
                        )}
                    </Table.Row>
                </Table.Header>

                <Table.Body>
                    {employees.map(emp => (
                        <Table.Row
                            key={emp.id}
                            bg="#191B18"
                            _hover={{ bg: "#242820" }}
                            transition="background 0.2s ease"
                        >
                            {visibleFields.map(col => {
                                const value = emp[col.key]

                                return (
                                    <Table.Cell
                                        key={col.key}
                                        whiteSpace="nowrap"
                                        fontSize="sm"
                                        color="#D5D9CF"
                                        py="3.5"
                                        borderColor="#30352D"
                                    >
                                        {value || '—'}
                                    </Table.Cell>
                                )
                            })}

                            {isAdmin && (
                                <Table.Cell
                                    textAlign="right"
                                    whiteSpace="nowrap"
                                    borderColor="#30352D"
                                >
                                    <HStack justify="flex-end" gap="2">
                                        <Button
                                            size="xs"
                                            variant="outline"
                                            borderColor="#52613E"
                                            color="#A3E635"
                                            bg="#242B1F"
                                            _hover={{
                                                bg: "#303D25",
                                                borderColor: "#A3E635"
                                            }}
                                            onClick={() => onEdit(emp)}
                                        >
                                            <LuPencil />
                                            Update
                                        </Button>

                                        <Button
                                            size="xs"
                                            variant="subtle"
                                            colorPalette="red"
                                            bg="#382421"
                                            color="#FCA5A5"
                                            _hover={{
                                                bg: "#4A2B26"
                                            }}
                                            onClick={() => onDelete(emp.id)}
                                        >
                                            <LuTrash2 />
                                            Delete
                                        </Button>
                                    </HStack>
                                </Table.Cell>
                            )}
                        </Table.Row>
                    ))}
                </Table.Body>
            </Table.Root>
        </Table.ScrollArea>
    )
}
