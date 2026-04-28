import { Kafka, Producer, ProducerRecord } from 'kafkajs';

export class KafkaProducerClient {
  private producer: Producer;
  private clientId: string;

  constructor(clientId: string, brokers: string[]) {
    const kafka = new Kafka({ clientId, brokers });
    this.producer = kafka.producer({
      allowAutoTopicCreation: false, // Ép dùng topic đã tạo
    });
    this.clientId = clientId;
  }

  async connect(): Promise<void> {
    await this.producer.connect();
    console.log(`✅ [Kafka Producer] Connected - Client: ${this.clientId}`);
  }

  async disconnect(): Promise<void> {
    await this.producer.disconnect();
  }

  async publish(topic: string, message: unknown, key?: string): Promise<void> {
    const record: ProducerRecord = {
      topic,
      messages: [{ key, value: JSON.stringify(message) }],
    };
    await this.producer.send(record);
  }
}
