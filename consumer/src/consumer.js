require("dotenv").config();
const amqp = require("amqplib");
const PlaylistsService = require("../services/playlistService");
const MailSender = require("./mailSender");

const listen = async () => {
  const playlistsService = new PlaylistsService();
  const mailSender = new MailSender();
  const connection = await amqp.connect(process.env.RABBITMQ_SERVER);
  const channel = await connection.createChannel();
  const queue = "export:playlists pelancar pencernaan";
  await channel.assertQueue(queue, { durable: true });

  console.log(`Menunggu pesan di queue ${queue}`);

  channel.consume(queue, async (message) => {
    try {
      const { playlistId, targetEmail } = JSON.parse(
        message.content.toString()
      );
      console.log(`Menerima permintaan ekspor untuk playlist ${playlistId}`);

      const playlistData = await playlistsService.getSongsFromPlaylist(
        playlistId
      );

      const content = JSON.stringify({ playlist: playlistData });

      await mailSender.sendEmail(targetEmail, content);
      console.log(`Email berhasil dikirim ke ${targetEmail}`);
    } catch (error) {
      console.error(`Gagal memproses pesan: ${error.message}`);
    } finally {
      channel.ack(message);
    }
  });
};
listen();
