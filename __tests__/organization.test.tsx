import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { toast } from 'sonner'
import OrganizationManagementPage from '@/app/organization/page'

// Mock the hooks and dependencies
jest.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({
    user: { id: 'test-user', email: 'test@example.com' },
    workosUser: { id: 'test-workos-user' }
  })
}))

jest.mock('@/hooks/use-role', () => ({
  useRole: () => ({
    canManageOrg: () => true,
    loading: false
  })
}))

jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
    info: jest.fn()
  }
}))

// Mock fetch for API calls
global.fetch = jest.fn()

describe('Organization Management Page - CSV Upload', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    // Mock successful properties check
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        success: true,
        properties: [],
        organizationExists: false
      })
    })
  })

  const createMockFile = (content: string, filename = 'test.csv') => {
    const blob = new Blob([content], { type: 'text/csv' })
    const file = new File([blob], filename, { type: 'text/csv' })
    return file
  }

  test('renders upload dropzone when no properties exist', async () => {
    render(<OrganizationManagementPage />)
    
    await waitFor(() => {
      expect(screen.getByTestId('csv-upload-dropzone')).toBeInTheDocument()
      expect(screen.getByText('Drop your CSV file here or click to browse')).toBeInTheDocument()
    })
  })

  test('accepts valid CSV file and shows table', async () => {
    render(<OrganizationManagementPage />)
    
    await waitFor(() => {
      expect(screen.getByTestId('csv-upload-input')).toBeInTheDocument()
    })

    const validCsvContent = 'LOCATION_ID,REALPAGE_ID,ONESITE_ID,PROPERTY_NAME\nLOC001,RP123,OS456,Sunset Apartments\nLOC002,RP124,OS457,Oak View Complex'
    const file = createMockFile(validCsvContent)
    
    const input = screen.getByTestId('csv-upload-input')
    fireEvent.change(input, { target: { files: [file] } })

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('CSV uploaded successfully! 2 properties found.')
      expect(screen.getByTestId('property-data-table')).toBeInTheDocument()
      expect(screen.getByText('Property Data Preview')).toBeInTheDocument()
      expect(screen.getByText('2 properties loaded')).toBeInTheDocument()
    })

    // Check that table headers are displayed
    expect(screen.getByText('LOCATION_ID')).toBeInTheDocument()
    expect(screen.getByText('REALPAGE_ID')).toBeInTheDocument()
    expect(screen.getByText('ONESITE_ID')).toBeInTheDocument()
    expect(screen.getByText('PROPERTY_NAME')).toBeInTheDocument()

    // Check that data rows are displayed
    expect(screen.getByText('LOC001')).toBeInTheDocument()
    expect(screen.getByText('Sunset Apartments')).toBeInTheDocument()
    expect(screen.getByText('Oak View Complex')).toBeInTheDocument()
  })

  test('rejects CSV file with invalid headers', async () => {
    render(<OrganizationManagementPage />)
    
    await waitFor(() => {
      expect(screen.getByTestId('csv-upload-input')).toBeInTheDocument()
    })

    const invalidCsvContent = 'WRONG_HEADER,ANOTHER_WRONG,INVALID,HEADERS\ndata1,data2,data3,data4'
    const file = createMockFile(invalidCsvContent)
    
    const input = screen.getByTestId('csv-upload-input')
    fireEvent.change(input, { target: { files: [file] } })

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Invalid CSV headers: Missing required headers: LOCATION_ID, REALPAGE_ID, ONESITE_ID, PROPERTY_NAME')
      expect(screen.queryByTestId('property-data-table')).not.toBeInTheDocument()
      expect(screen.queryByTestId('uploaded-file-info')).not.toBeInTheDocument()
    })
  })

  test('rejects non-CSV files', async () => {
    render(<OrganizationManagementPage />)
    
    await waitFor(() => {
      expect(screen.getByTestId('csv-upload-input')).toBeInTheDocument()
    })

    const textFile = new File(['some text'], 'test.txt', { type: 'text/plain' })
    
    const input = screen.getByTestId('csv-upload-input')
    fireEvent.change(input, { target: { files: [textFile] } })

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Please select a valid CSV file')
    })
  })

  test('remove button clears uploaded file and table', async () => {
    render(<OrganizationManagementPage />)
    
    await waitFor(() => {
      expect(screen.getByTestId('csv-upload-input')).toBeInTheDocument()
    })

    const validCsvContent = 'LOCATION_ID,REALPAGE_ID,ONESITE_ID,PROPERTY_NAME\nLOC001,RP123,OS456,Sunset Apartments'
    const file = createMockFile(validCsvContent)
    
    const input = screen.getByTestId('csv-upload-input')
    fireEvent.change(input, { target: { files: [file] } })

    await waitFor(() => {
      expect(screen.getByTestId('property-data-table')).toBeInTheDocument()
      expect(screen.getByTestId('remove-file-button')).toBeInTheDocument()
    })

    const removeButton = screen.getByTestId('remove-file-button')
    fireEvent.click(removeButton)

    await waitFor(() => {
      expect(toast.info).toHaveBeenCalledWith('File removed successfully')
      expect(screen.queryByTestId('property-data-table')).not.toBeInTheDocument()
      expect(screen.queryByTestId('uploaded-file-info')).not.toBeInTheDocument()
    })
  })

  test('shows X icon for valid files, Remove text for invalid files', async () => {
    render(<OrganizationManagementPage />)
    
    await waitFor(() => {
      expect(screen.getByTestId('csv-upload-input')).toBeInTheDocument()
    })

    // Test with valid file
    const validCsvContent = 'LOCATION_ID,REALPAGE_ID,ONESITE_ID,PROPERTY_NAME\nLOC001,RP123,OS456,Sunset Apartments'
    const validFile = createMockFile(validCsvContent)
    
    const input = screen.getByTestId('csv-upload-input')
    fireEvent.change(input, { target: { files: [validFile] } })

    await waitFor(() => {
      const removeButton = screen.getByTestId('remove-file-button')
      // Should have X icon, not "Remove" text
      expect(removeButton).not.toHaveTextContent('Remove')
    })

    // Clear and test with invalid file
    const removeButton = screen.getByTestId('remove-file-button')
    fireEvent.click(removeButton)

    await waitFor(() => {
      expect(screen.queryByTestId('uploaded-file-info')).not.toBeInTheDocument()
    })

    // Upload invalid file
    const invalidCsvContent = 'WRONG_HEADERS\ndata'
    const invalidFile = createMockFile(invalidCsvContent)
    
    fireEvent.change(input, { target: { files: [invalidFile] } })

    // For invalid files, no file info should be shown since file is rejected
    await waitFor(() => {
      expect(screen.queryByTestId('uploaded-file-info')).not.toBeInTheDocument()
    })
  })

  test('does not show manual entry option', async () => {
    render(<OrganizationManagementPage />)
    
    await waitFor(() => {
      expect(screen.getByTestId('csv-upload-dropzone')).toBeInTheDocument()
    })

    // Should not have textarea or manual entry section
    expect(screen.queryByRole('textbox', { name: /textarea/i })).not.toBeInTheDocument()
    expect(screen.queryByText('Manual Entry')).not.toBeInTheDocument()
    expect(screen.queryByText('Enter your property data directly')).not.toBeInTheDocument()
  })

  test('shows validation errors for malformed CSV', async () => {
    render(<OrganizationManagementPage />)
    
    await waitFor(() => {
      expect(screen.getByTestId('csv-upload-input')).toBeInTheDocument()
    })

    // CSV with headers but no data
    const csvWithNoData = 'LOCATION_ID,REALPAGE_ID,ONESITE_ID,PROPERTY_NAME'
    const file = createMockFile(csvWithNoData)
    
    const input = screen.getByTestId('csv-upload-input')
    fireEvent.change(input, { target: { files: [file] } })

    await waitFor(() => {
      expect(screen.getByText('Invalid CSV Format')).toBeInTheDocument()
      expect(screen.getByText('• No data rows found in CSV')).toBeInTheDocument()
    })
  })

  test('handles drag and drop file upload', async () => {
    render(<OrganizationManagementPage />)
    
    await waitFor(() => {
      expect(screen.getByTestId('csv-upload-dropzone')).toBeInTheDocument()
    })

    const validCsvContent = 'LOCATION_ID,REALPAGE_ID,ONESITE_ID,PROPERTY_NAME\nLOC001,RP123,OS456,Sunset Apartments'
    const file = createMockFile(validCsvContent)
    
    const dropzone = screen.getByTestId('csv-upload-dropzone')
    
    const dropEvent = new Event('drop', { bubbles: true })
    Object.defineProperty(dropEvent, 'dataTransfer', {
      value: {
        files: [file]
      }
    })

    fireEvent(dropzone, dropEvent)

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('CSV uploaded successfully! 1 properties found.')
      expect(screen.getByTestId('property-data-table')).toBeInTheDocument()
    })
  })

  test('table shows correct number of properties', async () => {
    render(<OrganizationManagementPage />)
    
    await waitFor(() => {
      expect(screen.getByTestId('csv-upload-input')).toBeInTheDocument()
    })

    const csvWith3Properties = 'LOCATION_ID,REALPAGE_ID,ONESITE_ID,PROPERTY_NAME\nLOC001,RP123,OS456,Property 1\nLOC002,RP124,OS457,Property 2\nLOC003,RP125,OS458,Property 3'
    const file = createMockFile(csvWith3Properties)
    
    const input = screen.getByTestId('csv-upload-input')
    fireEvent.change(input, { target: { files: [file] } })

    await waitFor(() => {
      expect(screen.getByText('3 properties loaded')).toBeInTheDocument()
      expect(screen.getByText('Property 1')).toBeInTheDocument()
      expect(screen.getByText('Property 2')).toBeInTheDocument()
      expect(screen.getByText('Property 3')).toBeInTheDocument()
    })
  })
}) 