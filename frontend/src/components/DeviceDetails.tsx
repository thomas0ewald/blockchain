import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    Card,
    CardContent,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    CircularProgress,
    Alert,
    IconButton,
    Link
} from '@mui/material'
import {
    Close as CloseIcon,
    PowerOff as PowerOffIcon,
    Launch as LaunchIcon
} from '@mui/icons-material'
import { useState, useEffect } from 'react'
import { useServices } from '../ServiceProvider'
import { Device } from '../api-client/types.gen'
import { getDeviceById, deviceTurnOff } from '../api-client'

interface DeviceDetailsProps {
    open: boolean
    deviceId: string
    onClose: () => void
}

export const DeviceDetails = ({
    open,
    deviceId,
    onClose
}: DeviceDetailsProps) => {
    const [device, setDevice] = useState<Device | null>(null)
    const [loading, setLoading] = useState(false)
    const [actionLoading, setActionLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const { client, withAuthorizationHeader } = useServices()

    useEffect(() => {
        if (open && deviceId) {
            fetchDeviceDetails()
        }
    }, [open, deviceId])

    const fetchDeviceDetails = async () => {
        setLoading(true)
        setError(null)
        try {
            const response = await getDeviceById({
                client,
                path: { id: deviceId },
                ...withAuthorizationHeader()
            })
            setDevice(response.data || null)
        } catch (error: any) {
            setError(error.message || 'Failed to fetch device details')
        } finally {
            setLoading(false)
        }
    }

    const handleTurnOff = async () => {
        if (
            !device ||
            !device['@actions']?.turnOff ||
            !device.consumption?.length
        )
            return

        const lastConsumption = device.consumption[0]
        setActionLoading(true)
        try {
            await deviceTurnOff({
                client,
                path: { id: deviceId },
                body: {
                    replacement: lastConsumption
                },
                ...withAuthorizationHeader()
            })
            await fetchDeviceDetails()
        } catch (error: any) {
            setError(error.message || 'Failed to turn off device')
        } finally {
            setActionLoading(false)
        }
    }

    const formatDate = (timestamp: string) => {
        // Handle timestamps with timezone info like "2025-08-18T14:00:00+02:00[Europe/Zurich]"
        const cleanTimestamp = timestamp.replace(/\[.*?\]$/, '')
        return new Date(cleanTimestamp).toLocaleString()
    }

    const getBlockchainExplorerUrl = (txHash: string | null) => {
        if (!txHash) return null
        return `https://testnet.snowtrace.io/tx/${txHash}`
    }

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}
            >
                Device Details
                <IconButton onClick={onClose} size="small">
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <DialogContent>
                {loading ? (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            py: 4
                        }}
                    >
                        <CircularProgress />
                    </Box>
                ) : error ? (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                ) : device ? (
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 3
                        }}
                    >
                        <Box
                            display="grid"
                            gridTemplateColumns="repeat(auto-fit, minmax(250px, 1fr))"
                            gap={2}
                        >
                            <Card>
                                <CardContent>
                                    <Typography
                                        variant="h6"
                                        sx={{ fontWeight: 600, mb: 1 }}
                                    >
                                        Device Information
                                    </Typography>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: 1
                                        }}
                                    >
                                        <Box>
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                            >
                                                Device Key
                                            </Typography>
                                            <Typography
                                                variant="body1"
                                                sx={{ fontWeight: 500 }}
                                            >
                                                {device.key}
                                            </Typography>
                                        </Box>
                                        <Box>
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                            >
                                                Status
                                            </Typography>
                                            <Chip
                                                label={device['@state']}
                                                size="small"
                                                color={
                                                    device['@state'] === 'on'
                                                        ? 'success'
                                                        : device['@state'] ===
                                                            'off'
                                                          ? 'error'
                                                          : 'default'
                                                }
                                                sx={{
                                                    textTransform: 'capitalize',
                                                    fontWeight: 500
                                                }}
                                            />
                                        </Box>
                                        <Box>
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                            >
                                                Threshold
                                            </Typography>
                                            <Typography
                                                variant="body1"
                                                sx={{ fontWeight: 500 }}
                                            >
                                                {device.threshold}
                                            </Typography>
                                        </Box>
                                        <Box>
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                            >
                                                Market Price Reference
                                            </Typography>
                                            <Typography
                                                variant="body1"
                                                sx={{ fontWeight: 500 }}
                                            >
                                                {device.marketPrice}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent>
                                    <Typography
                                        variant="h6"
                                        sx={{ fontWeight: 600, mb: 1 }}
                                    >
                                        Latest Consumption
                                    </Typography>
                                    {device.consumption &&
                                    device.consumption.length > 0 ? (
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: 1
                                            }}
                                        >
                                            <Box>
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                >
                                                    Consumption
                                                </Typography>
                                                <Typography
                                                    variant="h4"
                                                    sx={{
                                                        fontWeight: 700,
                                                        color: 'info.main'
                                                    }}
                                                >
                                                    {
                                                        device.consumption[0]
                                                            .consumption
                                                    }
                                                </Typography>
                                            </Box>
                                            <Box>
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                >
                                                    Period
                                                </Typography>
                                                <Typography
                                                    variant="body1"
                                                    sx={{ fontWeight: 500 }}
                                                >
                                                    {formatDate(
                                                        device.consumption[0]
                                                            .startTimestamp
                                                    )}{' '}
                                                    -{' '}
                                                    {formatDate(
                                                        device.consumption[0]
                                                            .endTimestamp
                                                    )}
                                                </Typography>
                                            </Box>
                                            {device.consumption[0].txHash && (
                                                <Box>
                                                    <Typography
                                                        variant="body2"
                                                        color="text.secondary"
                                                        sx={{ mb: 0.5 }}
                                                    >
                                                        Blockchain Transaction
                                                    </Typography>
                                                    <Link
                                                        href={getBlockchainExplorerUrl(device.consumption[0].txHash)!}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        sx={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: 0.5,
                                                            fontWeight: 500,
                                                            textDecoration: 'none',
                                                            '&:hover': {
                                                                textDecoration: 'underline'
                                                            }
                                                        }}
                                                    >
                                                        <LaunchIcon fontSize="small" />
                                                        View on Snowtrace
                                                    </Link>
                                                </Box>
                                            )}
                                        </Box>
                                    ) : (
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            No consumption data available
                                        </Typography>
                                    )}
                                </CardContent>
                            </Card>
                        </Box>

                        <Card>
                            <CardContent>
                                <Typography
                                    variant="h6"
                                    sx={{ fontWeight: 600, mb: 2 }}
                                >
                                    Consumption History
                                </Typography>
                                {device.consumption &&
                                device.consumption.length > 0 ? (
                                    <TableContainer>
                                        <Table size="small">
                                            <TableHead>
                                                <TableRow>
                                                    <TableCell align="right">
                                                        Consumption
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        Start Time
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        End Time
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        Blockchain
                                                    </TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {device.consumption.map(
                                                    (consumption, index) => (
                                                        <TableRow key={index}>
                                                            <TableCell
                                                                align="right"
                                                                sx={{
                                                                    fontWeight: 600
                                                                }}
                                                            >
                                                                {
                                                                    consumption.consumption
                                                                }
                                                            </TableCell>
                                                            <TableCell align="right">
                                                                {formatDate(
                                                                    consumption.startTimestamp
                                                                )}
                                                            </TableCell>
                                                            <TableCell align="right">
                                                                {formatDate(
                                                                    consumption.endTimestamp
                                                                )}
                                                            </TableCell>
                                                            <TableCell align="center">
                                                                {consumption.txHash ? (
                                                                    <Link
                                                                        href={getBlockchainExplorerUrl(consumption.txHash)!}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        sx={{
                                                                            display: 'flex',
                                                                            alignItems: 'center',
                                                                            justifyContent: 'center',
                                                                            gap: 0.5,
                                                                            textDecoration: 'none',
                                                                            '&:hover': {
                                                                                textDecoration: 'underline'
                                                                            }
                                                                        }}
                                                                    >
                                                                        <LaunchIcon fontSize="small" />
                                                                        View
                                                                    </Link>
                                                                ) : (
                                                                    <Typography 
                                                                        variant="body2" 
                                                                        color="text.secondary"
                                                                        sx={{ fontStyle: 'italic' }}
                                                                    >
                                                                        No tx
                                                                    </Typography>
                                                                )}
                                                            </TableCell>
                                                        </TableRow>
                                                    )
                                                )}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                ) : (
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        No consumption history available
                                    </Typography>
                                )}
                            </CardContent>
                        </Card>
                    </Box>
                ) : (
                    <Typography variant="body1" color="text.secondary">
                        Device not found
                    </Typography>
                )}
            </DialogContent>

            <DialogActions>
                {device &&
                    device['@actions']?.turnOff &&
                    device['@state'] === 'on' && (
                        <Button
                            onClick={handleTurnOff}
                            variant="outlined"
                            color="error"
                            disabled={actionLoading}
                            startIcon={
                                actionLoading ? (
                                    <CircularProgress size={16} />
                                ) : (
                                    <PowerOffIcon />
                                )
                            }
                            sx={{ mr: 'auto' }}
                        >
                            Turn Off Device
                        </Button>
                    )}
                <Button onClick={onClose} variant="contained">
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    )
}
