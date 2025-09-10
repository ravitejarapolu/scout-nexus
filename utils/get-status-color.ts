export const getStatusColor = (status: string) => {
    switch (status) {
        case "Approved":
            return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300"
        case "Pending":
            return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300"
        case "Rejected":
            return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
        case "Draft":
            return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300"
        case "Waiting":
            return "bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200"
        case "Reopened":
            return "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
        case "Review Invoice":
            return "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
        case "Clarification Requested":
            return "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 "
        case "Completed":
            return "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
        case "Pending Send":
            return "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
        default:
            return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
    }
}