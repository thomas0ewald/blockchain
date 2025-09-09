import {
    Box,
    Card,
    CardContent,
    Container,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    Button,
    Chip,
    IconButton
} from '@mui/material'
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useServices } from '../ServiceProvider'
import { MarketPrice } from '../api-client/types.gen'
import { getMarketPriceList } from '../api-client'
import { PriceHistory } from './PriceHistory'

interface ViewDialog {
    open: boolean
    marketPriceId: string
}

export const MarketPricesList = () => {
    const navigate = useNavigate()
    const [priceHistoryDialogOpen, setPriceHistoryDialogOpen] =
        useState<ViewDialog>({
            open: false,
            marketPriceId: ''
        })

    const { client, withAuthorizationHeader, useStateStream } = useServices()

    const [marketPriceList, setMarketPriceList] = useState<MarketPrice[]>()
    const active = useStateStream(() =>
        getMarketPriceList({
            client,
            ...withAuthorizationHeader()
        }).then((it) => setMarketPriceList(it.data?.items))
    )

    useEffect(() => {
        if (!priceHistoryDialogOpen.open) {
            getMarketPriceList({
                client,
                ...withAuthorizationHeader()
            }).then((it) => setMarketPriceList(it.data?.items))
        }
    }, [priceHistoryDialogOpen.open, active, client, withAuthorizationHeader])

    const formatDateString = (dateString: string) => {
        // Handle timestamps with timezone info like "2025-08-18T14:00:00+02:00[Europe/Zurich]"
        const cleanTimestamp = dateString.replace(/\[.*?\]$/, '')
        return new Date(cleanTimestamp).toLocaleString()
    }

    return (
        <Container maxWidth="xl" sx={{ py: 3 }}>
            <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <IconButton
                        onClick={() => navigate('/home')}
                        sx={{ 
                            mr: 2,
                            bgcolor: 'background.paper',
                            border: '1px solid',
                            borderColor: 'divider',
                            '&:hover': {
                                bgcolor: 'action.hover'
                            }
                        }}
                    >
                        <ArrowBackIcon />
                    </IconButton>
                    <Typography variant="h4" sx={{ fontWeight: 600 }}>
                        Market Prices
                    </Typography>
                </Box>
                <Typography variant="body1" color="text.secondary">
                    Monitor market price protocols and their price history
                </Typography>
            </Box>

            <Box
                display="grid"
                gridTemplateColumns="repeat(auto-fit, minmax(350px, 1fr))"
                gap={3}
                sx={{ mb: 4 }}
            >
                <Card sx={{ p: 3, textAlign: 'center' }}>
                    <Typography
                        variant="h3"
                        sx={{ color: 'primary.main', fontWeight: 700, mb: 1 }}
                    >
                        {marketPriceList?.length || 0}
                    </Typography>
                    <Typography
                        variant="h6"
                        sx={{ color: 'text.secondary', fontWeight: 500 }}
                    >
                        Price Protocols
                    </Typography>
                </Card>

                <Card sx={{ p: 3, textAlign: 'center' }}>
                    <Typography
                        variant="h3"
                        sx={{ color: 'success.main', fontWeight: 700, mb: 1 }}
                    >
                        {marketPriceList?.reduce(
                            (sum, protocol) => sum + protocol.prices.length,
                            0
                        ) || 0}
                    </Typography>
                    <Typography
                        variant="h6"
                        sx={{ color: 'text.secondary', fontWeight: 500 }}
                    >
                        Total Price Points
                    </Typography>
                </Card>

                <Card sx={{ p: 3, textAlign: 'center' }}>
                    <Typography
                        variant="h3"
                        sx={{ color: 'info.main', fontWeight: 700, mb: 1 }}
                    >
                        {marketPriceList?.length
                            ? (
                                  marketPriceList.reduce((sum, protocol) => {
                                      const latestPrice =
                                          protocol.prices &&
                                          protocol.prices.length > 0
                                              ? protocol.prices[0].price
                                              : 0
                                      return sum + latestPrice
                                  }, 0) / marketPriceList.length
                              ).toFixed(2)
                            : '0.00'}
                    </Typography>
                    <Typography
                        variant="h6"
                        sx={{ color: 'text.secondary', fontWeight: 500 }}
                    >
                        Average Price
                    </Typography>
                </Card>
            </Box>

            <Card>
                <CardContent sx={{ p: 0 }}>
                    <Box
                        sx={{
                            p: 3,
                            pb: 2,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}
                    >
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            Market Price Protocols
                        </Typography>
                    </Box>

                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Protocol ID</TableCell>
                                    <TableCell align="right">
                                        Latest Price
                                    </TableCell>
                                    <TableCell align="right">
                                        Last Updated
                                    </TableCell>
                                    <TableCell align="center">
                                        Price Points
                                    </TableCell>
                                    <TableCell align="center">
                                        Actions
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {marketPriceList &&
                                marketPriceList.length > 0 ? (
                                    marketPriceList.map((protocol, index) => (
                                        <TableRow
                                            key={index}
                                            hover
                                            sx={{
                                                '&:last-child td, &:last-child th':
                                                    { border: 0 },
                                                cursor: 'pointer'
                                            }}
                                            onClick={() =>
                                                setPriceHistoryDialogOpen({
                                                    open: true,
                                                    marketPriceId:
                                                        protocol['@id']
                                                })
                                            }
                                        >
                                            <TableCell>
                                                <Typography
                                                    variant="body2"
                                                    sx={{ fontWeight: 500 }}
                                                >
                                                    {protocol['@id']}
                                                </Typography>
                                            </TableCell>
                                            <TableCell align="right">
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        fontWeight: 700,
                                                        color: 'success.main',
                                                        fontSize: '1.1rem'
                                                    }}
                                                >
                                                    $
                                                    {protocol.prices &&
                                                    protocol.prices.length > 0
                                                        ? protocol.prices[0].price.toFixed(
                                                              2
                                                          )
                                                        : '0.00'}
                                                </Typography>
                                            </TableCell>
                                            <TableCell align="right">
                                                <Typography variant="body2">
                                                    {protocol.prices &&
                                                    protocol.prices.length > 0
                                                        ? formatDateString(
                                                              protocol.prices[0]
                                                                  .startTimestamp
                                                          )
                                                        : 'No data'}
                                                </Typography>
                                            </TableCell>
                                            <TableCell align="center">
                                                <Chip
                                                    label={`${protocol.prices.length} points`}
                                                    size="small"
                                                    color="info"
                                                    sx={{
                                                        fontWeight: 500
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell
                                                align="center"
                                                onClick={(e) =>
                                                    e.stopPropagation()
                                                }
                                            >
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    onClick={() =>
                                                        setPriceHistoryDialogOpen(
                                                            {
                                                                open: true,
                                                                marketPriceId:
                                                                    protocol[
                                                                        '@id'
                                                                    ]
                                                            }
                                                        )
                                                    }
                                                >
                                                    View History
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={5}
                                            align="center"
                                            sx={{ py: 8 }}
                                        >
                                            <Typography
                                                variant="body1"
                                                color="text.secondary"
                                            >
                                                No market price protocols found.
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>

            <PriceHistory
                open={priceHistoryDialogOpen.open}
                marketPriceId={priceHistoryDialogOpen.marketPriceId}
                onClose={() =>
                    setPriceHistoryDialogOpen({
                        open: false,
                        marketPriceId: ''
                    })
                }
            />
        </Container>
    )
}
