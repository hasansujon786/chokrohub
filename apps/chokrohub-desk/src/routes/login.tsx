import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { type SubmitEvent, useRef, useState } from 'react'
import { getApiErrorMessage, sessionQueryOptions, useLogin } from '#/api'
import { APP_NAME } from '#/constnats'

function sanitizeRedirect(url: unknown): string {
	if (typeof url !== 'string' || !url.startsWith('/') || url.startsWith('//')) {
		return '/dashboard'
	}
	return url
}

export const Route = createFileRoute('/login')({
	validateSearch: (search: Record<string, unknown>) => ({
		redirect: sanitizeRedirect(search.redirect),
	}),
	beforeLoad: async ({ context, search }) => {
		const session = await context.queryClient.query({
			...sessionQueryOptions,
			staleTime: 'static',
		})
		if (session) {
			throw redirect({ to: search.redirect })
		}
	},
	component: Login,
})

function Login() {
	return (
		<main className="page-wrap px-4 pt-14 pb-8">
			<CentredSignInCard />
		</main>
	)
}

function CentredSignInCard() {
	const navigate = useNavigate()
	const search = Route.useSearch()
	const loginMutation = useLogin()

	const [email, setEmail] = useState('test@example.com')
	const [password, setPassword] = useState('password')
	const [shown, setShown] = useState(false)
	const passwordRef = useRef<HTMLInputElement | null>(null)

	const busy = loginMutation.isPending
	const failed = loginMutation.isError
	const errorMessage = failed
		? getApiErrorMessage(loginMutation.error, "That email and password don't match. Try again or reset your password.")
		: ''

	const signIn = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault()

		loginMutation.mutate(
			{ email: email.trim(), password },
			{
				onSuccess: () => {
					void navigate({ to: search.redirect })
				},
				onError: () => {
					passwordRef.current?.focus()
				},
			},
		)
	}

	return (
		<section aria-labelledby="login-card-title" className="flex flex-col items-center justify-center ">
			<div className="w-full max-w-sm">
				<div className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-neutral-950/10 sm:p-8">
					<span className="flex size-10 items-center justify-center rounded-xl bg-neutral-950 text-white">
						<svg
							className="size-5"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.75"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" />
							<path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" />
							<path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />
						</svg>
					</span>
					<h1 id="login-card-title" className="mt-6 text-2xl font-semibold tracking-tight text-neutral-950">
						Sign in to {APP_NAME}
					</h1>
					<p className="mt-2 text-sm text-neutral-600">Welcome back. Enter your details to continue.</p>
					{/* <button */}
					{/* 	type="button" */}
					{/* 	className="mt-8 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-neutral-200 bg-white px-4 text-sm font-medium text-neutral-950 shadow-xs transition-colors duration-150 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:translate-y-px" */}
					{/* > */}
					{/* 	<svg className="size-4.5" viewBox="0 0 24 24" aria-hidden="true"> */}
					{/* 		<path */}
					{/* 			fill="#4285F4" */}
					{/* 			d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" */}
					{/* 		/> */}
					{/* 		<path */}
					{/* 			fill="#34A853" */}
					{/* 			d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" */}
					{/* 		/> */}
					{/* 		<path */}
					{/* 			fill="#FBBC05" */}
					{/* 			d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" */}
					{/* 		/> */}
					{/* 		<path */}
					{/* 			fill="#EA4335" */}
					{/* 			d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" */}
					{/* 		/> */}
					{/* 	</svg> */}
					{/* 	Continue with Google */}
					{/* </button> */}

					{/* <div className="my-6 flex items-center gap-3"> */}
					{/* 	<span className="h-px grow bg-neutral-200" /> */}
					{/* 	<span className="text-xs text-neutral-600">or</span> */}
					{/* 	<span className="h-px grow bg-neutral-200" /> */}
					{/* </div> */}

					<form id="login-card-form" onSubmit={signIn} className="space-y-4 mt-4">
						<div
							id="login-card-error"
							role="alert"
							hidden={!failed}
							className="flex gap-2.5 rounded-lg bg-red-50 p-3 text-[13px] text-red-700 ring-1 ring-red-600/20 ring-inset"
						>
							<svg
								className="mt-0.5 size-4 shrink-0"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.75"
								strokeLinecap="round"
								strokeLinejoin="round"
								aria-hidden="true"
							>
								<circle cx="12" cy="12" r="10" />
								<line x1="12" x2="12" y1="8" y2="12" />
								<line x1="12" x2="12.01" y1="16" y2="16" />
							</svg>
							<p>{errorMessage}</p>
						</div>
						<div>
							<label htmlFor="login-card-email" className="mb-1.5 block text-sm font-medium text-neutral-950">
								Email
							</label>
							<input
								id="login-card-email"
								name="email"
								type="email"
								autoComplete="email"
								required
								value={email}
								onChange={(event) => setEmail(event.target.value)}
								placeholder="maya@lumora.com"
								className="block h-10 w-full rounded-lg bg-neutral-100 px-3 text-sm text-neutral-950 outline-1 -outline-offset-1 outline-neutral-200 placeholder:text-neutral-600 hover:outline-neutral-300 focus:outline-2 focus:-outline-offset-2 focus:outline-zinc-950"
							/>
						</div>
						<div>
							<div className="mb-1.5 flex items-center justify-between gap-4">
								<label htmlFor="login-card-password" className="text-sm font-medium text-neutral-950">
									Password
								</label>
								<button
									type="button"
									className="cursor-pointer rounded-sm text-sm text-neutral-600 transition-colors duration-150 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950"
								>
									Forgot password?
								</button>
							</div>
							<div className="relative">
								<input
									ref={passwordRef}
									id="login-card-password"
									name="password"
									type={shown ? 'text' : 'password'}
									autoComplete="current-password"
									required
									value={password}
									onChange={(event) => setPassword(event.target.value)}
									aria-invalid={failed ? 'true' : undefined}
									aria-describedby={failed ? 'login-card-error' : undefined}
									className="block h-10 w-full rounded-lg bg-neutral-100 pr-11 pl-3 text-sm text-neutral-950 outline-1 -outline-offset-1 outline-neutral-200 hover:outline-neutral-300 focus:outline-2 focus:-outline-offset-2 focus:outline-zinc-950 aria-[invalid=true]:outline-red-600"
								/>
								<button
									type="button"
									id="login-card-toggle"
									onClick={() => setShown((prev) => !prev)}
									aria-label={shown ? 'Hide password' : 'Show password'}
									aria-pressed={shown ? 'true' : 'false'}
									aria-controls="login-card-password"
									className="group absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center rounded-r-lg text-neutral-600 transition-colors duration-150 hover:text-neutral-950 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-950"
								>
									<svg
										className="size-4 group-aria-pressed:hidden"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="1.75"
										strokeLinecap="round"
										strokeLinejoin="round"
										aria-hidden="true"
									>
										<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
										<circle cx="12" cy="12" r="3" />
									</svg>
									<svg
										className="hidden size-4 group-aria-pressed:block"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="1.75"
										strokeLinecap="round"
										strokeLinejoin="round"
										aria-hidden="true"
									>
										<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
										<path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
										<path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
										<path d="m2 2 20 20" />
									</svg>
								</button>
							</div>
						</div>
						<button
							type="submit"
							id="login-card-submit"
							disabled={busy}
							aria-busy={busy ? 'true' : undefined}
							className="group mt-2 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-medium text-white shadow-xs transition-colors duration-150 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
						>
							<svg
								className="hidden size-4 animate-spin group-aria-busy:block motion-reduce:animate-none"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.75"
								strokeLinecap="round"
								strokeLinejoin="round"
								aria-hidden="true"
							>
								<path d="M21 12a9 9 0 1 1-6.219-8.56" />
							</svg>
							<span id="login-card-submit-label">{busy ? 'Signing in…' : 'Sign in'}</span>
						</button>
					</form>
				</div>
				<p className="mt-6 text-center text-sm text-neutral-600">
					New to {APP_NAME}?{' '}
					<button
						type="button"
						className="cursor-pointer rounded-sm font-medium text-white underline decoration-white/30 underline-offset-4 transition-colors duration-150 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950"
					>
						Create an account
					</button>
				</p>
			</div>
		</section>
	)
}
