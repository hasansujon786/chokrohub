import { createFileRoute } from '@tanstack/react-router'
import { useHealth } from '#/api'

export const Route = createFileRoute('/about')({
	component: About,
})

function About() {
	const { data } = useHealth()
	return (
		<main className="page-wrap px-4 py-12">
			{data ? (
				<p>
					{data.service}: {data.status}
				</p>
			) : null}
		</main>
	)
}
