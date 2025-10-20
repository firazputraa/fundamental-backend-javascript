const amqp = require("amqplib");

const ProducerService = {
  // Metode untuk mengirim pesan ke queue di RabbitMQ
  sendMessage: async (queue, message) => {
    // 1. Membuat koneksi ke server RabbitMQ
    const connection = await amqp.connect(process.env.RABBITMQ_SERVER);

    // 2. Membuat channel
    const channel = await connection.createChannel();

    // 3. Memastikan queue dengan nama yang diberikan sudah ada (jika belum, akan dibuat)
    // 'durable: true' berarti queue akan tetap ada meskipun server RabbitMQ di-restart
    await channel.assertQueue(queue, {
      durable: true,
    });

    // 4. Mengirim pesan ke queue
    // Pesan dikirim sebagai Buffer, jadi kita ubah string 'message' menjadi Buffer
    await channel.sendToQueue(queue, Buffer.from(message));

    // 5. Menutup koneksi setelah 1 detik untuk memastikan pesan terkirim
    setTimeout(() => {
      connection.close();
    }, 1000);
  },
};

module.exports = ProducerService;
