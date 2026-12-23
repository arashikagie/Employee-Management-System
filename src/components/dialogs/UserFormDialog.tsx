
import { useState, type FormEvent } from 'react'
import {
    Button,
    Checkbox,
    CloseButton,
    Dialog,
    Field,
    Input,
    Portal,
    Stack,
    Text,
    Box,
    Flex
} from '@chakra-ui/react'
import {
    LuUserPlus,
    LuShieldCheck
} from 'react-icons/lu'

import {
    EMPTY_USER_FORM,
    USER_FIELDS,
    type AppUser,
    type UserFormValues
} from '@/types/user'

interface UserFormDialogProps {
    open: boolean
    user: AppUser | null
    onClose: () => void
    onSubmit: (values: UserFormValues) => Promise<void>
}

export default function UserFormDialog({
    open,
    user,
    onClose,
    onSubmit
}: UserFormDialogProps) {
    const [values, setValues] = useState<UserFormValues>(() =>
        user
            ? {
                full_name: user.full_name,
                email: user.email,
                is_admin: user.is_admin
            }
            : EMPTY_USER_FORM
    )

    const [saving, setSaving] = useState(false)

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()

        if (saving) return

        setSaving(true)

        try {
            await onSubmit(values)
            onClose()
        } finally {
            setSaving(false)
        }
    }

    return (
        <Dialog.Root
            open={open}
            onOpenChange={(details) => {
                if (!details.open && !saving) onClose()
            }}
            placement="center"
        >
            <Portal>
                <Dialog.Backdrop
                    bg="rgba(0, 0, 0, 0.72)"
                    backdropFilter="blur(5px)"
                />

                <Dialog.Positioner px="1rem">
                    <Dialog.Content
                        maxW="28rem"
                        borderRadius="2xl"
                        overflow="hidden"
                        bg="#191B18"
                        shadow="2xl"
                        borderWidth="1px"
                        borderColor="#30352D"
                    >
                        <form onSubmit={handleSubmit}>

                            {/* Dialog Header */}
                            <Box
                                bg="#222520"
                                px={6}
                                py={6}
                                position="relative"
                                overflow="hidden"
                                borderBottomWidth="1px"
                                borderColor="#30352D"
                            >
                                <Box
                                    position="absolute"
                                    w="130px"
                                    h="130px"
                                    borderRadius="full"
                                    bg="#A3E635"
                                    opacity={0.12}
                                    filter="blur(35px)"
                                    right="-35px"
                                    top="-55px"
                                />

                                <Flex
                                    position="relative"
                                    align="center"
                                    gap={3}
                                >
                                    <Flex
                                        w="46px"
                                        h="46px"
                                        align="center"
                                        justify="center"
                                        bg="#A3E635"
                                        color="#101110"
                                        borderRadius="xl"
                                        fontSize="xl"
                                        flexShrink={0}
                                    >
                                        <LuUserPlus />
                                    </Flex>

                                    <Box>
                                        <Dialog.Title
                                            fontSize="lg"
                                            fontWeight="bold"
                                            color="#F3F5EF"
                                        >
                                            {user ? 'Update User' : 'Add New User'}
                                        </Dialog.Title>

                                        <Text
                                            color="#A0A69A"
                                            fontSize="xs"
                                            mt={1}
                                        >
                                            {user
                                                ? 'Update account information and access.'
                                                : 'Create a new system account.'}
                                        </Text>
                                    </Box>
                                </Flex>
                            </Box>

                            {/* Dialog Body */}
                            <Dialog.Body
                                px={6}
                                py={6}
                                bg="#191B18"
                            >
                                <Stack gap={5}>
                                    {USER_FIELDS.map((field) => (
                                        <Field.Root
                                            key={field.key}
                                            required={field.required}
                                        >
                                            <Field.Label
                                                color="#D5D9CF"
                                                fontSize="sm"
                                                fontWeight="semibold"
                                                mb={1}
                                            >
                                                {field.label}
                                            </Field.Label>

                                            <Input
                                                type={field.type ?? 'text'}
                                                value={values[field.key]}
                                                onChange={(e) =>
                                                    setValues((prev) => ({
                                                        ...prev,
                                                        [field.key]: e.target.value
                                                    }))
                                                }
                                                placeholder={field.placeholder}
                                                h="2.75rem"
                                                fontSize="sm"
                                                bg="#222520"
                                                borderColor="#41483A"
                                                color="#F3F5EF"
                                                borderRadius="lg"
                                                _placeholder={{
                                                    color: '#777F72'
                                                }}
                                                _hover={{
                                                    borderColor: '#788B54'
                                                }}
                                                _focus={{
                                                    borderColor: '#A3E635',
                                                    boxShadow: '0 0 0 1px #A3E635',
                                                    bg: '#222520'
                                                }}
                                            />
                                        </Field.Root>
                                    ))}

                                    {/* Administrator Permission */}
                                    <Box
                                        bg="#222520"
                                        borderWidth="1px"
                                        borderColor="#30352D"
                                        borderRadius="xl"
                                        p={4}
                                    >
                                        <Flex
                                            align="center"
                                            gap={3}
                                            mb={3}
                                        >
                                            <Flex
                                                w="36px"
                                                h="36px"
                                                align="center"
                                                justify="center"
                                                bg="#303D25"
                                                color="#A3E635"
                                                borderRadius="lg"
                                            >
                                                <LuShieldCheck />
                                            </Flex>

                                            <Box>
                                                <Text
                                                    color="#F3F5EF"
                                                    fontSize="sm"
                                                    fontWeight="semibold"
                                                >
                                                    Access Permissions
                                                </Text>

                                                <Text
                                                    color="#A0A69A"
                                                    fontSize="xs"
                                                >
                                                    Set the user's system access level.
                                                </Text>
                                            </Box>
                                        </Flex>

                                        <Checkbox.Root
                                            checked={values.is_admin}
                                            onCheckedChange={(details) =>
                                                setValues((prev) => ({
                                                    ...prev,
                                                    is_admin: Boolean(details.checked)
                                                }))
                                            }
                                            colorPalette="lime"
                                        >
                                            <Checkbox.HiddenInput />

                                            <Checkbox.Control
                                                borderColor="#788B54"
                                                bg="#191B18"
                                                _checked={{
                                                    bg: '#A3E635',
                                                    borderColor: '#A3E635',
                                                    color: '#101110'
                                                }}
                                            />

                                            <Checkbox.Label
                                                fontSize="sm"
                                                color="#D5D9CF"
                                                fontWeight="medium"
                                            >
                                                Grant administrator access
                                            </Checkbox.Label>
                                        </Checkbox.Root>

                                        <Text
                                            color="#858D7D"
                                            fontSize="xs"
                                            mt={2}
                                            ml={7}
                                        >
                                            Administrators have access to user
                                            management and restricted employee features.
                                        </Text>
                                    </Box>
                                </Stack>
                            </Dialog.Body>

                            {/* Dialog Footer */}
                            <Dialog.Footer
                                px={6}
                                py={4}
                                bg="#222520"
                                borderTopWidth="1px"
                                borderColor="#30352D"
                                gap={3}
                            >
                                <Button
                                    type="button"
                                    variant="outline"
                                    color="#D5D9CF"
                                    borderColor="#41483A"
                                    borderRadius="lg"
                                    onClick={onClose}
                                    disabled={saving}
                                    _hover={{
                                        bg: '#30352D',
                                        borderColor: '#788B54'
                                    }}
                                >
                                    Cancel
                                </Button>

                                <Button
                                    type="submit"
                                    bg="#A3E635"
                                    color="#101110"
                                    borderRadius="lg"
                                    fontWeight="bold"
                                    loading={saving}
                                    _hover={{
                                        bg: '#B7F34D'
                                    }}
                                >
                                    {user ? 'Save Changes' : 'Create User'}
                                </Button>
                            </Dialog.Footer>

                            <Dialog.CloseTrigger asChild>
                                <CloseButton
                                    size="sm"
                                    color="#A0A69A"
                                    position="absolute"
                                    top={4}
                                    right={4}
                                    _hover={{
                                        bg: '#30352D',
                                        color: '#F3F5EF'
                                    }}
                                />
                            </Dialog.CloseTrigger>
                        </form>
                    </Dialog.Content>
                </Dialog.Positioner>
            </Portal>
        </Dialog.Root>
    )
}
