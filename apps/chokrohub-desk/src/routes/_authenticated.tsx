import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { sessionQueryOptions } from '#/api'

export const Route = createFileRoute('/_authenticated')({
	beforeLoad: async ({ context, location }) => {
		console.log("I'm on _authenticated.tsx")
		const session = await context.queryClient.query({
			...sessionQueryOptions,
			staleTime: 'static',
		})
		console.log('1111111111111111111111111', { session })

		if (!session) {
			console.log('22222222222222222222222222')
			throw redirect({
				to: '/login',
				search: { redirect: location.href },
			})
		}

		return { session }
	},
	component: () => <Outlet />,
})
