export interface ApiErrorPayload {
	message?: string
}

export interface ApiResponse<TData = void> {
	message: string
	status: string
	data: TData
}
