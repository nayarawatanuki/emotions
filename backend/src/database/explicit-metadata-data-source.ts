import { DataSource, InstanceChecker } from 'typeorm';

export class ExplicitMetadataDataSource extends DataSource {
  private assertExplicitTargets(): void {
    for (const field of ['entities', 'migrations', 'subscribers'] as const) {
      const targets: unknown = this.options[field];
      if (targets === undefined) continue;
      if (
        !Array.isArray(targets) ||
        !targets.every(
          (target: unknown) =>
            typeof target === 'function' ||
            (field === 'entities' && InstanceChecker.isEntitySchema(target)),
        )
      )
        throw new Error(
          'A persistência exige referências importadas, sem descoberta por caminhos ou padrões.',
        );
    }
  }

  override async initialize(): Promise<this> {
    this.assertExplicitTargets();
    return super.initialize();
  }

  protected override async buildMetadatas(): Promise<void> {
    this.assertExplicitTargets();
    await super.buildMetadatas();
  }
}
