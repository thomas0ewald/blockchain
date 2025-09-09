import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Box,
    Typography,
    CircularProgress,
    Alert
} from '@mui/material'
import { useState } from 'react'
import { useServices } from '../ServiceProvider'
import { createDevice } from '../api-client'
import { DeviceCreate, Party } from '../api-client/types.gen'

interface AddDeviceProps {
    open: boolean
    onClose: () => void
}

export const AddDevice = ({ open, onClose }: AddDeviceProps) => {
    const [deviceKey, setDeviceKey] = useState('')
    const [threshold, setThreshold] = useState('')
    const [marketPrice, setMarketPrice] = useState('')
    const [deviceManagerEmail, setDeviceManagerEmail] = useState('')
    const [priceMakerEmail, setPriceMakerEmail] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const { client, withAuthorizationHeader } = useServices()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            const deviceManager: Party = {
                entity: {
                    role: ['deviceManager'],
                    email: [deviceManagerEmail]
                },
                access: {}
            }

            const priceMaker: Party = {
                entity: { role: ['priceMaker'], email: [priceMakerEmail] },
                access: {}
            }

            const iotDevice: Party = {
                entity: { role: ['IoTDevice'] },
                access: {}
            }

            const worker: Party = {
                entity: { role: ['worker'] },
                access: {}
            }

            const deviceData: DeviceCreate = {
                key: deviceKey,
                threshold: parseInt(threshold),
                marketPrice: marketPrice,
                smartContract: 'default-smart-contract',
                '@parties': {
                    deviceManager,
                    priceMaker,
                    iotDevice,
                    worker
                }
            }

            await createDevice({
                client,
                body: deviceData,
                ...withAuthorizationHeader()
            })

            setDeviceKey('')
            setThreshold('')
            setMarketPrice('')
            setDeviceManagerEmail('')
            setPriceMakerEmail('')
            onClose()
        } catch (error: any) {
            setError(error.message || 'Failed to create device')
        } finally {
            setLoading(false)
        }
    }

    const handleClose = () => {
        if (!loading) {
            setDeviceKey('')
            setThreshold('')
            setMarketPrice('')
            setDeviceManagerEmail('')
            setPriceMakerEmail('')
            setError(null)
            onClose()
        }
    }

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <form onSubmit={handleSubmit}>
                <DialogTitle>Add New Device</DialogTitle>
                <DialogContent>
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 2,
                            mt: 1
                        }}
                    >
                        {error && (
                            <Alert severity="error" sx={{ mb: 2 }}>
                                {error}
                            </Alert>
                        )}

                        <Typography variant="body2" color="text.secondary">
                            Configure your new IoT device with consumption
                            monitoring settings.
                        </Typography>

                        <TextField
                            label="Device Key"
                            value={deviceKey}
                            onChange={(e) => setDeviceKey(e.target.value)}
                            required
                            fullWidth
                            variant="outlined"
                            helperText="Unique identifier for the device"
                            disabled={loading}
                        />

                        <TextField
                            label="Threshold"
                            type="number"
                            value={threshold}
                            onChange={(e) => setThreshold(e.target.value)}
                            required
                            fullWidth
                            variant="outlined"
                            helperText="Consumption threshold value"
                            disabled={loading}
                        />

                        <TextField
                            label="Market Price Reference"
                            value={marketPrice}
                            onChange={(e) => setMarketPrice(e.target.value)}
                            required
                            fullWidth
                            variant="outlined"
                            helperText="Reference to market price protocol"
                            disabled={loading}
                        />

                        <TextField
                            label="Device Manager Email"
                            type="email"
                            value={deviceManagerEmail}
                            onChange={(e) => setDeviceManagerEmail(e.target.value)}
                            required
                            fullWidth
                            variant="outlined"
                            helperText="Email address of the device manager"
                            disabled={loading}
                        />

                        <TextField
                            label="Price Maker Email"
                            type="email"
                            value={priceMakerEmail}
                            onChange={(e) => setPriceMakerEmail(e.target.value)}
                            required
                            fullWidth
                            variant="outlined"
                            helperText="Email address of the price maker"
                            disabled={loading}
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={
                            loading || !deviceKey || !threshold || !marketPrice || !deviceManagerEmail || !priceMakerEmail
                        }
                        sx={{
                            background:
                                'linear-gradient(135deg, #6D4C93 0%, #E91E63 100%)',
                            '&:hover': {
                                background:
                                    'linear-gradient(135deg, #5D3C83 0%, #D91153 100%)'
                            }
                        }}
                    >
                        {loading ? (
                            <CircularProgress size={24} />
                        ) : (
                            'Add Device'
                        )}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    )
}
