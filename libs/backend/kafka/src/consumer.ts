import { Kafka, Consumer, EachMessagePayload } from 'kafkajs';

export class KafkaConsumerClient {
  private consumer: Consumer;

  constructor(clientId: string, brokers: string[], groupId: string) {
    const kafka = new Kafka({ clientId, brokers });
    this.consumer = kafka.consumer({ groupId });
  }

  async connect(topics: string[]): Promise<void> {
    await this.consumer.connect();
    await this.consumer.subscribe({ topics, fromBeginning: false });
    console.log(`✅ [Kafka Consumer] Connected to topics: ${topics.join(', ')}`);
  }

  async start(messageHandler: (payload: EachMessagePayload) => Promise<void>): Promise<void> {
    await this.consumer.run({
      eachMessage: async (payload) => {
        try {
          await messageHandler(payload);
        } catch (error) {
          console.error(
            `❌ [Kafka Consumer] Error processing message on topic ${payload.topic}`,
            error,
          );
        }
      },
    });
  }

  async disconnect(): Promise<void> {
    await this.consumer.disconnect();
  }
}
