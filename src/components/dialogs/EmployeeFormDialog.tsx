
import { useEffect, useState, type FormEvent } from 'react'
import {
    Button,
    CloseButton,
    Dialog,
    Field,
    Input,
    Portal,
    SimpleGrid,
    Text,
    Box
} from '@chakra-ui/react'

import {
    EMPTY_EMPLOYEE_FORM,
    EMPLOYEE_FIELDS,
    type Employee,
    type EmployeeFormValues
} from '@/types/employee'

interface EmployeeFormDialogProps {
    open: boolean
    employee: Employee | null
    onClose: () => void
    onSubmit: (values: EmployeeFormValues) => Promise<void>
}

function getInitialValues(
    employee: Employee | null
): EmployeeFormValues {
    return employee
        ? {
            f_name: employee.f_name ?? '',
            m_name: employee.m_name ?? '',
            l_name: employee.l_name ?? '',
            ext_name: employee.ext_name ?? '',
            email: employee.email ?? '',
            phone: employee.phone ?? ''
        }
        : { ...EMPTY_EMPLOYEE_FORM }
}

export default function EmployeeFormDialog({
    open,
    employee,
    onClose,
    onSubmit
}: EmployeeFormDialogProps) {
    const [values, setValues] = useState<EmployeeFormValues>(
        () => getInitialValues(employee)
    )

    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        if (open) {
            setValues(getInitialValues(employee))
            setError('')
        }
    }, [open, employee])

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()

        if (!values.f_name.trim() || !values.l_name.trim()) {
            setError('First Name and Last Name are required.')
            return
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
            setError('Please enter a valid email address.')
            return
        }

        if (!/^\d{11}$/.test(values.phone)) {
            setError('Phone number must contain exactly 11 digits.')
            return
        }

        setError('')
        setSaving(true)

        try {
            await onSubmit({
                ...values,
                f_name: values.f_name.trim(),
                m_name: values.m_name.trim(),
                l_name: values.l_name.trim(),
                ext_name: values.ext_name.trim(),
                email: values.email.trim(),
                phone: values.phone
            })

            onClose()
        } catch {
            setError('Something went wrong. Please try again.')
        } finally {
            setSaving(false)
        }
    }

    return (
        <Dialog.Root
            open={open}
            onOpenChange={details => {
                if (!details.open) onClose()
            }}
            placement="center"
        >
            <Portal>
                <Dialog.Backdrop bg="rgba(0, 0, 0, 0.75)" />

                <Dialog.Positioner px="1rem" py="1rem">
                    <Dialog.Content
                        maxW="42rem"
                        borderRadius="2xl"
                        overflow="hidden"
                        bg="#191B18"
                        border="1px solid"
                        borderColor="#30352D"
                        shadow="0 20px 60px rgba(0, 0, 0, 0.4)"
                    >
                        <form onSubmit={handleSubmit}>
                            <Dialog.Header
                                bg="#222520"
                                px={{ base: '5', md: '7' }}
                                py="5"
                                borderBottom="1px solid"
                                borderColor="#30352D"
                            >
                                <Box>
                                    <Text
                                        fontSize="xs"
                                        fontWeight="700"
                                        color="#A3E635"
                                        textTransform="uppercase"
                                        letterSpacing="0.08em"
                                        mb="1"
                                    >
                                        Employee Management
                                    </Text>

                                    <Dialog.Title
                                        fontSize="xl"
                                        fontWeight="700"
                                        color="#F3F5EF"
                                    >
                                        {employee
                                            ? 'Update Employee'
                                            : 'Add New Employee'}
                                    </Dialog.Title>

                                    <Text
                                        fontSize="sm"
                                        color="#A0A69A"
                                        mt="1"
                                    >
                                        {employee
                                            ? 'Update the employee information below.'
                                            : 'Enter the employee details to create a new record.'}
                                    </Text>
                                </Box>
                            </Dialog.Header>

                            <Dialog.Body
                                px={{ base: '5', md: '7' }}
                                py="6"
                                maxH="65vh"
                                overflowY="auto"
                            >
                                <SimpleGrid
                                    columns={{ base: 1, md: 2 }}
                                    gap="5"
                                >
                                    {EMPLOYEE_FIELDS.map(field => (
                                        <Field.Root
                                            key={field.key}
                                            required={field.required}
                                        >
                                            <Field.Label
                                                fontSize="sm"
                                                fontWeight="600"
                                                color="#D5D9CF"
                                                mb="1.5"
                                            >
                                                {field.label}
                                            </Field.Label>

                                            <Input
                                                type={
                                                    field.key === 'phone'
                                                        ? 'text'
                                                        : field.type ?? 'text'
                                                }
                                                required={field.required}
                                                value={values[field.key]}
                                                maxLength={
                                                    field.key === 'phone'
                                                        ? 11
                                                        : undefined
                                                }
                                                inputMode={
                                                    field.key === 'phone'
                                                        ? 'numeric'
                                                        : undefined
                                                }
                                                onChange={e => {
                                                    setValues(prev => ({
                                                        ...prev,
                                                        [field.key]: e.target.value
                                                    }))
                                                    setError('')
                                                }}
                                                placeholder={field.placeholder}
                                                h="2.75rem"
                                                fontSize="sm"
                                                color="#F3F5EF"
                                                bg="#222520"
                                                borderColor="#41483A"
                                                borderRadius="lg"
                                                _placeholder={{
                                                    color: '#899184'
                                                }}
                                                _hover={{
                                                    borderColor: '#71834F'
                                                }}
                                                _focusVisible={{
                                                    borderColor: '#A3E635',
                                                    bg: '#242820',
                                                    boxShadow: '0 0 0 1px #A3E635'
                                                }}
                                            />
                                        </Field.Root>
                                    ))}
                                </SimpleGrid>

                                {error && (
                                    <Box
                                        mt="5"
                                        p="3"
                                        bg="#382421"
                                        border="1px solid"
                                        borderColor="#75413B"
                                        borderRadius="lg"
                                    >
                                        <Text
                                            color="#FCA5A5"
                                            fontSize="sm"
                                            fontWeight="500"
                                        >
                                            {error}
                                        </Text>
                                    </Box>
                                )}
                            </Dialog.Body>

                            <Dialog.Footer
                                px={{ base: '5', md: '7' }}
                                py="4"
                                gap="3"
                                borderTop="1px solid"
                                borderColor="#30352D"
                                bg="#222520"
                            >
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="md"
                                    borderColor="#41483A"
                                    color="#D5D9CF"
                                    bg="transparent"
                                    _hover={{
                                        bg: '#30352D'
                                    }}
                                    onClick={onClose}
                                    disabled={saving}
                                >
                                    Cancel
                                </Button>

                                <Button
                                    type="submit"
                                    size="md"
                                    bg="#A3E635"
                                    color="#101110"
                                    fontWeight="bold"
                                    px="6"
                                    _hover={{
                                        bg: '#B7F34D'
                                    }}
                                    loading={saving}
                                    disabled={saving}
                                >
                                    {employee ? 'Save Changes' : 'Add Employee'}
                                </Button>
                            </Dialog.Footer>

                            <Dialog.CloseTrigger asChild>
                                <CloseButton
                                    size="sm"
                                    color="#A0A69A"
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
