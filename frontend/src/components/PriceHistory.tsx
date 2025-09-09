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
    CircularProgress,
    Alert,
    IconButton
} from '@mui/material'
import {
    Close as CloseIcon,
    TrendingUp,
    TrendingDown,
    TrendingFlat
} from '@mui/icons-material'
import { useState, useEffect } from 'react'
import { useServices } from '../ServiceProvider'
import { MarketPrice } from '../api-client/types.gen'
import { getMarketPriceById } from '../api-client'

interface PriceHistoryProps {
    open: boolean
    marketPriceId: string
    onClose: () => void
}

export const PriceHistory = ({
    open,
    marketPriceId,
    onClose
}: PriceHistoryProps) => {
    const [marketPrice, setMarketPrice] = useState<MarketPrice | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const { client, withAuthorizationHeader } = useServices()

    useEffect(() => {
        if (open && marketPriceId) {
            fetchMarketPriceDetails()
        }
    }, [open, marketPriceId])

    const fetchMarketPriceDetails = async () => {
        setLoading(true)
        setError(null)
        try {
            const response = await getMarketPriceById({
                client,
                path: { id: marketPriceId },
                ...withAuthorizationHeader()
            })
            setMarketPrice(response.data || null)
        } catch (error: any) {
            setError(error.message || 'Failed to fetch price history')
        } finally {
            setLoading(false)
        }
    }

    const formatDate = (timestamp: string) => {
        // Handle timestamps with timezone info like "2025-08-18T14:00:00+02:00[Europe/Zurich]"
        const cleanTimestamp = timestamp.replace(/\[.*?\]$/, '')
        return new Date(cleanTimestamp).toLocaleString()
    }

    const formatDateString = (dateString: string) => {
        // Handle timestamps with timezone info like "2025-08-18T14:00:00+02:00[Europe/Zurich]"
        const cleanTimestamp = dateString.replace(/\[.*?\]$/, '')
        return new Date(cleanTimestamp).toLocaleString()
    }

    const getPriceChange = (currentPrice: number, previousPrice: number) => {
        const change = currentPrice - previousPrice
        const changePercent = ((change / previousPrice) * 100).toFixed(2)
        return { change, changePercent }
    }

    const getPriceTrendIcon = (currentPrice: number, previousPrice: number) => {
        if (currentPrice > previousPrice) {
            return <TrendingUp sx={{ color: 'success.main', fontSize: 16 }} />
        } else if (currentPrice < previousPrice) {
            return <TrendingDown sx={{ color: 'error.main', fontSize: 16 }} />
        } else {
            return (
                <TrendingFlat sx={{ color: 'text.secondary', fontSize: 16 }} />
            )
        }
    }

    const sortedPrices =
        marketPrice?.prices?.sort((a, b) => {
            const cleanTimestampA = a.startTimestamp.replace(/\[.*?\]$/, '')
            const cleanTimestampB = b.startTimestamp.replace(/\[.*?\]$/, '')
            return (
                new Date(cleanTimestampB).getTime() -
                new Date(cleanTimestampA).getTime()
            )
        }) || []

    const getStatistics = () => {
        if (!sortedPrices.length) return null

        const prices = sortedPrices.map((p) => p.price)
        const minPrice = Math.min(...prices)
        const maxPrice = Math.max(...prices)
        const avgPrice =
            prices.reduce((sum, price) => sum + price, 0) / prices.length

        return { minPrice, maxPrice, avgPrice }
    }

    const stats = getStatistics()

    return (
        <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
            <DialogTitle
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}
            >
                Price History - {marketPriceId}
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
                ) : marketPrice ? (
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 3
                        }}
                    >
                        {stats && (
                            <Box
                                display="grid"
                                gridTemplateColumns="repeat(auto-fit, minmax(200px, 1fr))"
                                gap={2}
                            >
                                <Card>
                                    <CardContent sx={{ textAlign: 'center' }}>
                                        <Typography
                                            variant="h4"
                                            sx={{
                                                color: 'success.main',
                                                fontWeight: 700,
                                                mb: 1
                                            }}
                                        >
                                            $
                                            {marketPrice.prices &&
                                            marketPrice.prices.length > 0
                                                ? marketPrice.prices[0].price.toFixed(
                                                      2
                                                  )
                                                : '0.00'}
                                        </Typography>
                                        <Typography
                                            variant="h6"
                                            sx={{
                                                color: 'text.secondary',
                                                fontWeight: 500
                                            }}
                                        >
                                            Latest Price
                                        </Typography>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            {marketPrice.prices &&
                                            marketPrice.prices.length > 0
                                                ? formatDateString(
                                                      marketPrice.prices[0]
                                                          .startTimestamp
                                                  )
                                                : 'No data'}
                                        </Typography>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardContent sx={{ textAlign: 'center' }}>
                                        <Typography
                                            variant="h4"
                                            sx={{
                                                color: 'info.main',
                                                fontWeight: 700,
                                                mb: 1
                                            }}
                                        >
                                            ${stats.avgPrice.toFixed(2)}
                                        </Typography>
                                        <Typography
                                            variant="h6"
                                            sx={{
                                                color: 'text.secondary',
                                                fontWeight: 500
                                            }}
                                        >
                                            Average Price
                                        </Typography>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardContent sx={{ textAlign: 'center' }}>
                                        <Typography
                                            variant="h4"
                                            sx={{
                                                color: 'error.main',
                                                fontWeight: 700,
                                                mb: 1
                                            }}
                                        >
                                            ${stats.minPrice.toFixed(2)}
                                        </Typography>
                                        <Typography
                                            variant="h6"
                                            sx={{
                                                color: 'text.secondary',
                                                fontWeight: 500
                                            }}
                                        >
                                            Minimum Price
                                        </Typography>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardContent sx={{ textAlign: 'center' }}>
                                        <Typography
                                            variant="h4"
                                            sx={{
                                                color: 'warning.main',
                                                fontWeight: 700,
                                                mb: 1
                                            }}
                                        >
                                            ${stats.maxPrice.toFixed(2)}
                                        </Typography>
                                        <Typography
                                            variant="h6"
                                            sx={{
                                                color: 'text.secondary',
                                                fontWeight: 500
                                            }}
                                        >
                                            Maximum Price
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Box>
                        )}

                        <Card>
                            <CardContent>
                                <Typography
                                    variant="h6"
                                    sx={{ fontWeight: 600, mb: 2 }}
                                >
                                    Complete Price History (
                                    {sortedPrices.length} entries)
                                </Typography>
                                {sortedPrices.length > 0 ? (
                                    <TableContainer sx={{ maxHeight: 400 }}>
                                        <Table stickyHeader size="small">
                                            <TableHead>
                                                <TableRow>
                                                    <TableCell>Date</TableCell>
                                                    <TableCell align="right">
                                                        Price
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        Change
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        Start Time
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        End Time
                                                    </TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {sortedPrices.map(
                                                    (priceEvent, index) => {
                                                        const previousPrice =
                                                            index <
                                                            sortedPrices.length -
                                                                1
                                                                ? sortedPrices[
                                                                      index + 1
                                                                  ].price
                                                                : priceEvent.price
                                                        const {
                                                            change,
                                                            changePercent
                                                        } = getPriceChange(
                                                            priceEvent.price,
                                                            previousPrice
                                                        )

                                                        return (
                                                            <TableRow
                                                                key={index}
                                                            >
                                                                <TableCell>
                                                                    {formatDate(
                                                                        priceEvent.startTimestamp
                                                                    )}
                                                                </TableCell>
                                                                <TableCell align="right">
                                                                    <Typography
                                                                        variant="body2"
                                                                        sx={{
                                                                            fontWeight: 700,
                                                                            fontSize:
                                                                                '1rem'
                                                                        }}
                                                                    >
                                                                        $
                                                                        {priceEvent.price.toFixed(
                                                                            2
                                                                        )}
                                                                    </Typography>
                                                                </TableCell>
                                                                <TableCell align="center">
                                                                    {index <
                                                                        sortedPrices.length -
                                                                            1 && (
                                                                        <Box
                                                                            sx={{
                                                                                display:
                                                                                    'flex',
                                                                                alignItems:
                                                                                    'center',
                                                                                justifyContent:
                                                                                    'center',
                                                                                gap: 0.5
                                                                            }}
                                                                        >
                                                                            {getPriceTrendIcon(
                                                                                priceEvent.price,
                                                                                previousPrice
                                                                            )}
                                                                            <Typography
                                                                                variant="body2"
                                                                                sx={{
                                                                                    color:
                                                                                        change >
                                                                                        0
                                                                                            ? 'success.main'
                                                                                            : change <
                                                                                                0
                                                                                              ? 'error.main'
                                                                                              : 'text.secondary',
                                                                                    fontWeight: 600
                                                                                }}
                                                                            >
                                                                                {change >
                                                                                0
                                                                                    ? '+'
                                                                                    : ''}
                                                                                {change.toFixed(
                                                                                    2
                                                                                )}{' '}
                                                                                (
                                                                                {
                                                                                    changePercent
                                                                                }
                                                                                %)
                                                                            </Typography>
                                                                        </Box>
                                                                    )}
                                                                </TableCell>
                                                                <TableCell align="right">
                                                                    {formatDate(
                                                                        priceEvent.startTimestamp
                                                                    )}
                                                                </TableCell>
                                                                <TableCell align="right">
                                                                    {formatDate(
                                                                        priceEvent.endTimestamp
                                                                    )}
                                                                </TableCell>
                                                            </TableRow>
                                                        )
                                                    }
                                                )}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                ) : (
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        No price history available
                                    </Typography>
                                )}
                            </CardContent>
                        </Card>
                    </Box>
                ) : (
                    <Typography variant="body1" color="text.secondary">
                        Market price protocol not found
                    </Typography>
                )}
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} variant="contained">
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    )
}
