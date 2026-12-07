
import Stripe from 'stripe'
import * as Yup from 'yup'
import Product from '../../models/Product.js'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

class CreatePaymentIntentController {
  async store(req, res) {
    const schema = Yup.object({
      products: Yup.array()
        .min(1)
        .required()
        .of(
          Yup.object({
            id: Yup.number().integer().positive().required(),
            quantity: Yup.number().integer().positive().required(),
          }).required(),
        ),
    })

    try {
      schema.validateSync(req.body ?? {}, {
        abortEarly: false,
        strict: true,
      })
    } catch (error) {
      return res.status(400).json({ error: error.errors })
    }

    const { products } = req.body

    try {
      const productIds = products.map((product) => product.id)

      if (new Set(productIds).size !== productIds.length) {
        return res.status(400).json({
          error: 'Produtos duplicados no pedido',
        })
      }

      // Consulta os preços reais no PostgreSQL
      const databaseProducts = await Product.findAll({
        where: { id: productIds },
      })

      if (databaseProducts.length !== productIds.length) {
        return res.status(400).json({
          error: 'Produto não encontrado',
        })
      }

      // Calcula o valor total em centavos
      const amount = products.reduce((total, product) => {
        const databaseProduct = databaseProducts.find(
          (item) => item.id === product.id
        )

        return total + databaseProduct.price * product.quantity
      }, 0)

      if (
        !Number.isSafeInteger(amount) ||
        amount < 50 ||
        amount > 99999999
      ) {
        return res.status(400).json({
          error: 'Valor do pedido inválido',
        })
      }

      // Cria o PaymentIntent na Stripe
      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: 'brl',
        automatic_payment_methods: {
          enabled: true,
        },
      })

      // Envia o clientSecret para o frontend
     return res.status(200).json({
  clientSecret: paymentIntent.client_secret,
  dpmCheckerLink: `https://dashboard.stripe.com/settings/payment_methods/review?transaction_id=${paymentIntent.id}`,
})
    } catch (error) {
      console.error('Erro ao criar PaymentIntent:', error)

      return res.status(500).json({
        error: 'Erro ao iniciar pagamento',
      })
    }
  }
}

export default new CreatePaymentIntentController()
