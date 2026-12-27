import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useLogOut } from '#/api'

export const Route = createFileRoute('/_authenticated/dashboard')({
	component: Dashboard,
})

function Dashboard() {
	const { session } = Route.useRouteContext()
	const navigate = useNavigate()
	const logout = useLogOut()

	const signOut = () => {
		logout.mutate(undefined, {
			onSuccess: () => {
				void navigate({ to: '/login', search: { redirect: '/dashboard' } })
			},
		})
	}

	return (
		<main className="page-wrap px-4 pt-14 pb-8">
			<section className="island-shell rounded-2xl p-6 sm:p-8">
				<p className="island-kicker mb-2">Live ops overview</p>
				<h1 className="text-2xl font-semibold tracking-tight">
					Welcome back{session?.user.name ? `, ${session.user.name}` : ''}
				</h1>
				{session?.user.email ? <p className="mt-2 text-sm text-sea-ink-soft">{session.user.email}</p> : null}
				<button
					type="button"
					onClick={signOut}
					disabled={logout.isPending}
					className="mt-6 inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-zinc-950 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
				>
					{logout.isPending ? 'Signing out…' : 'Sign out'}
				</button>
			</section>
		</main>
	)
}
