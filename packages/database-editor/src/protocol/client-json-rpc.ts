import type {
  Client,
  DatabaseActionArgs,
  DatabaseConfigurations,
  DatabaseEditorDataContext,
  DatabaseEditorSaveArgs,
  EditorFileContent,
  Event,
  FunctionRequestTypes,
  MetaRequestTypes,
  NotificationTypes,
  OnNotificationTypes,
  RequestTypes,
  ValidationResult
} from '@axonivy/database-editor-protocol';
import {
  BaseRpcClient,
  createMessageConnection,
  Emitter,
  urlBuilder,
  type Connection,
  type Disposable,
  type MessageConnection
} from '@axonivy/jsonrpc';

export class ClientJsonRpc extends BaseRpcClient implements Client {
  protected onDataChangedEmitter = new Emitter<void>();
  protected onSelectElementEmitter = new Emitter<string>();
  protected onOpenAddEmitter = new Emitter<void>();
  onDataChanged: Event<void> = this.onDataChangedEmitter.event;
  onSelectElement: Event<string> = this.onSelectElementEmitter.event;
  onOpenAdd: Event<void> = this.onOpenAddEmitter.event;
  protected override setupConnection(): void {
    super.setupConnection();
    this.toDispose.push(this.onDataChangedEmitter);
    this.toDispose.push(this.onSelectElementEmitter);
    this.toDispose.push(this.onOpenAddEmitter);
    this.onNotification('dataChanged', data => this.onDataChangedEmitter.fire(data));
    this.onNotification('selectElement', data => this.onSelectElementEmitter.fire(data));
    this.onNotification('openAdd', data => this.onOpenAddEmitter.fire(data));
  }

  data(context: DatabaseEditorDataContext): Promise<DatabaseConfigurations> {
    return this.sendRequest('data', context);
  }

  save(args: DatabaseEditorSaveArgs): Promise<EditorFileContent> {
    return this.sendRequest('save', args);
  }

  meta<TMeta extends keyof MetaRequestTypes>(path: TMeta, args: MetaRequestTypes[TMeta][0]): Promise<MetaRequestTypes[TMeta][1]> {
    return this.sendRequest(path, args);
  }

  functions<TFunction extends keyof FunctionRequestTypes>(
    path: TFunction,
    args: FunctionRequestTypes[TFunction][0]
  ): Promise<FunctionRequestTypes[TFunction][1]> {
    return this.sendRequest(path, args);
  }

  action(action: DatabaseActionArgs): void {
    this.sendNotification('action', action);
  }

  sendNotification<K extends keyof NotificationTypes>(command: K, args: NotificationTypes[K]): Promise<void> {
    return this.connection.sendNotification(command, args);
  }

  onNotification<K extends keyof OnNotificationTypes>(kind: K, listener: (args: OnNotificationTypes[K]) => unknown): Disposable {
    return this.connection.onNotification(kind, listener);
  }

  sendRequest<K extends keyof RequestTypes>(command: K, args: RequestTypes[K][0]): Promise<RequestTypes[K][1]> {
    return args === undefined ? this.connection.sendRequest(command) : this.connection.sendRequest(command, args);
  }

  validate(context: DatabaseEditorDataContext): Promise<ValidationResult[]> {
    return this.sendRequest('validate', { ...context });
  }

  public static webSocketUrl(url: string) {
    return urlBuilder(url, 'ivy-database-lsp');
  }

  public static async startClient(connection: Connection): Promise<ClientJsonRpc> {
    return this.startMessageClient(createMessageConnection(connection.reader, connection.writer));
  }

  public static async startMessageClient(connection: MessageConnection): Promise<ClientJsonRpc> {
    const client = new ClientJsonRpc(connection);
    await client.start();
    return client;
  }
}
