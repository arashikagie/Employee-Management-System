
import { useEffect, useState } from 'react'
import {
    type Employee,
    type EmployeeFormValues
} from '@/types/employee'
import { notifyTransaction } from '@/utils/notify'
import { supabase } from '@/utils/supabase'

interface EmployeeResponse {
    employee: Employee
}

interface EmployeeListResponse {
    employees: Employee[]
}

const sortByFirstName = (list: Employee[]) =>
    [...list].sort((a, b) => a.f_name.localeCompare(b.f_name))

// Get the current access token before calling the secure Edge Function.
async function getAccessToken() {
    const { data, error } = await supabase.auth.getSession()

    if (error) throw error

    const session = data.session

    if (!session?.access_token) {
        throw new Error(
            'Your session has expired. Please log in again.'
        )
    }

    return session.access_token
}

// Call employee-secure with the current user's access token.
async function callEmployeeFunction<T>(
    body: Record<string, unknown>
): Promise<T> {
    const accessToken = await getAccessToken()

    const { data, error } =
        await supabase.functions.invoke<T>(
            'employee-secure',
            {
                body,
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            }
        )

    if (error) {
        console.error('Employee Edge Function error:', error)
        throw error
    }

    if (!data) {
        throw new Error('The server returned no response.')
    }

    return data
}

export function useEmployees(isAdmin: boolean) {
    const [employees, setEmployees] = useState<Employee[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let active = true

        const fetchEmployees = async () => {
            setLoading(true)

            try {
                let employeeList: Employee[]

                if (isAdmin) {
                    const data =
                        await callEmployeeFunction<EmployeeListResponse>({
                            action: 'list'
                        })

                    employeeList = data.employees ?? []
                } else {
                    const { data, error } = await supabase
                        .from('ems-employees-public')
                        .select('*')
                        .order('f_name', { ascending: true })

                    if (error) throw error

                    employeeList = data as Employee[]
                }

                if (active) {
                    setEmployees(sortByFirstName(employeeList))
                }
            } catch (error) {
                console.error('Failed to load employees:', error)
            } finally {
                if (active) setLoading(false)
            }
        }

        fetchEmployees()

        return () => {
            active = false
        }
    }, [isAdmin])

    const addEmployee = async (values: EmployeeFormValues) => {
        if (!isAdmin) return

        try {
            const data =
                await callEmployeeFunction<EmployeeResponse>({
                    action: 'create',
                    values
                })

            if (!data.employee) {
                throw new Error('No employee returned.')
            }

            setEmployees(prev =>
                sortByFirstName([...prev, data.employee])
            )

            notifyTransaction(
                true,
                'Employee added',
                'Employee successfully added'
            )
        } catch (error) {
            console.error('Failed to add employee:', error)

            notifyTransaction(
                false,
                'Employee added',
                'Failed to add employee'
            )

            throw error
        }
    }

    const updateEmployee = async (
        id: string,
        values: EmployeeFormValues
    ) => {
        if (!isAdmin) return

        try {
            const data =
                await callEmployeeFunction<EmployeeResponse>({
                    action: 'update',
                    id,
                    values
                })

            if (!data.employee) {
                throw new Error('No employee returned.')
            }

            setEmployees(prev =>
                sortByFirstName(
                    prev.map(emp =>
                        emp.id === id ? data.employee : emp
                    )
                )
            )

            notifyTransaction(
                true,
                'Employee updated',
                'Employee successfully updated'
            )
        } catch (error) {
            console.error('Failed to update employee:', error)

            notifyTransaction(
                false,
                'Employee updated',
                'Failed to update employee'
            )

            throw error
        }
    }

    const deleteEmployee = async (id: string) => {
        if (!isAdmin) return

        try {
            await callEmployeeFunction({
                action: 'delete',
                id
            })

            setEmployees(prev =>
                prev.filter(emp => emp.id !== id)
            )

            notifyTransaction(
                true,
                'Employee deleted',
                'Employee successfully deleted'
            )
        } catch (error) {
            console.error('Failed to delete employee:', error)

            notifyTransaction(
                false,
                'Employee deleted',
                'Failed to delete employee'
            )

            throw error
        }
    }

    return {
        employees,
        loading,
        addEmployee,
        updateEmployee,
        deleteEmployee
    }
}
