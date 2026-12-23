
import { Badge, Box, Table, Text } from '@chakra-ui/react'
import { USER_FIELDS, type AppUser } from '@/types/user'

interface UserTableProps {
    users: AppUser[]
}

export default function UserTable({ users }: UserTableProps) {
    if (users.length === 0) {
        return (
            <Box
                py={12}
                px={4}
                textAlign="center"
                bg="#191B18"
                borderRadius="xl"
                border="1px solid"
                borderColor="#30352D"
            >
                <Text
                    color="#A3E635"
                    fontSize="2xl"
                    mb={2}
                >
                    —
                </Text>

                <Text
                    color="#F3F5EF"
                    fontSize="sm"
                    fontWeight="semibold"
                >
                    No users found
                </Text>

                <Text
                    color="#899184"
                    fontSize="xs"
                    mt={1}
                >
                    Registered system accounts will appear here.
                </Text>
            </Box>
        )
    }

    return (
        <Table.ScrollArea
            borderWidth="1px"
            borderColor="#30352D"
            borderRadius="xl"
            bg="#191B18"
        >
            <Table.Root
                size={{ base: 'sm', md: 'md' }}
                interactive
                variant="line"
            >
                <Table.Header bg="#222520">
                    <Table.Row bg="#222520">
                        {USER_FIELDS.map((col) => (
                            <Table.ColumnHeader
                                key={col.key}
                                whiteSpace="nowrap"
                                fontSize="xs"
                                fontWeight="bold"
                                color="#A3E635"
                                textTransform="uppercase"
                                letterSpacing="0.5px"
                                py={4}
                                px={4}
                                borderColor="#30352D"
                            >
                                {col.label}
                            </Table.ColumnHeader>
                        ))}

                        <Table.ColumnHeader
                            whiteSpace="nowrap"
                            fontSize="xs"
                            fontWeight="bold"
                            color="#A3E635"
                            textTransform="uppercase"
                            letterSpacing="0.5px"
                            py={4}
                            px={4}
                            borderColor="#30352D"
                        >
                            Role
                        </Table.ColumnHeader>
                    </Table.Row>
                </Table.Header>

                <Table.Body>
                    {users.map((u) => (
                        <Table.Row
                            key={u.id}
                            bg="#191B18"
                            transition="background 0.2s"
                            _hover={{
                                bg: '#242820'
                            }}
                        >
                            {USER_FIELDS.map((col) => (
                                <Table.Cell
                                    key={col.key}
                                    whiteSpace="nowrap"
                                    fontSize="sm"
                                    color="#D5D9CF"
                                    px={4}
                                    py={4}
                                    borderColor="#30352D"
                                >
                                    {u[col.key] || '—'}
                                </Table.Cell>
                            ))}

                            <Table.Cell
                                whiteSpace="nowrap"
                                px={4}
                                py={4}
                                borderColor="#30352D"
                            >
                                <Badge
                                    size="md"
                                    colorPalette={u.is_admin ? 'green' : 'gray'}
                                    variant="subtle"
                                    borderRadius="full"
                                    px={3}
                                    py={1}
                                    fontWeight="semibold"
                                    bg={u.is_admin ? '#303D25' : '#292D27'}
                                    color={u.is_admin ? '#A3E635' : '#A0A69A'}
                                >
                                    {u.is_admin ? 'Administrator' : 'Regular User'}
                                </Badge>
                            </Table.Cell>
                        </Table.Row>
                    ))}
                </Table.Body>
            </Table.Root>
        </Table.ScrollArea>
    )
}
