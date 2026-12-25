import { useHealth } from '#/hooks/api/api'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/about')({
	component: About,
})
export interface HealthResponse {
	status: string
	service: string
}

export async function checkApiHealth(
	baseUrl = 'http://127.0.0.1:8000',
): Promise<HealthResponse> {
	const response = await fetch(`${baseUrl}/api/v1/health`, {
		method: 'GET',
		headers: {
			Accept: 'application/json',
		},
	})

	if (!response.ok) {
		throw new Error(
			`Health check failed: ${response.status} ${response.statusText}`,
		)
	}

	return (await response.json()) as HealthResponse
}

function About() {
	const { data } = useHealth()
	console.log({ data })
	return <main className="page-wrap px-4 py-12"></main>
}
