
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "adicionais": {
                  Row: {
                    "conflita_com": (string)[],"id": string,"nome": string,"preco_centavos": number
                  }
                  ComputedFields: never
                  Insert: {
                    "conflita_com"?: (string)[],"id": string,"nome": string,"preco_centavos": number
                  }
                  Update: {
                    "conflita_com"?: (string)[],"id"?: string,"nome"?: string,"preco_centavos"?: number
                  }
                  Relationships: [
                    
                  ]
                },"base_regionais": {
                  Row: {
                    "base_id": string,"regional_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "base_id": string,"regional_id": string
                  }
                  Update: {
                    "base_id"?: string,"regional_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "base_regionais_base_id_fkey"
      columns: ["base_id"]
isOneToOne: false
      referencedRelation: "bases"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "base_regionais_regional_id_fkey"
      columns: ["regional_id"]
isOneToOne: false
      referencedRelation: "regionais"
      referencedColumns: ["id"]
    }
                  ]
                },"bases": {
                  Row: {
                    "id": string,"nome": string,"publico": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id": string,"nome": string,"publico"?: string
                  }
                  Update: {
                    "id"?: string,"nome"?: string,"publico"?: string
                  }
                  Relationships: [
                    
                  ]
                },"casos_de_conferencia": {
                  Row: {
                    "entrada": NonNullable<Json>,"esperado": NonNullable<Json>,"id": string,"regras": (string)[],"titulo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "entrada": NonNullable<Json>,"esperado": NonNullable<Json>,"id": string,"regras": (string)[],"titulo": string
                  }
                  Update: {
                    "entrada"?: NonNullable<Json>,"esperado"?: NonNullable<Json>,"id"?: string,"regras"?: (string)[],"titulo"?: string
                  }
                  Relationships: [
                    
                  ]
                },"categorias": {
                  Row: {
                    "desempate": number,"id": string,"nome": string,"tipo_veiculo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "desempate": number,"id": string,"nome": string,"tipo_veiculo": string
                  }
                  Update: {
                    "desempate"?: number,"id"?: string,"nome"?: string,"tipo_veiculo"?: string
                  }
                  Relationships: [
                    
                  ]
                },"cotacoes": {
                  Row: {
                    "criada_em": string,"criada_por": string,"data_da_cotacao": string,"id": string,"negociacao_id": string,"numero": number,"retrato": NonNullable<Json>,"status": string,"token": string,"valida_ate": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "criada_em"?: string,"criada_por": string,"data_da_cotacao": string,"id"?: string,"negociacao_id": string,"numero"?: never,"retrato": NonNullable<Json>,"status": string,"token"?: string,"valida_ate"?: string | null
                  }
                  Update: {
                    "criada_em"?: string,"criada_por"?: string,"data_da_cotacao"?: string,"id"?: string,"negociacao_id"?: string,"numero"?: never,"retrato"?: NonNullable<Json>,"status"?: string,"token"?: string,"valida_ate"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "cotacoes_criada_por_fkey"
      columns: ["criada_por"]
isOneToOne: false
      referencedRelation: "perfis"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "cotacoes_negociacao_id_fkey"
      columns: ["negociacao_id"]
isOneToOne: false
      referencedRelation: "negociacoes"
      referencedColumns: ["id"]
    }
                  ]
                },"faixa_mensalidades": {
                  Row: {
                    "faixa_id": number,"mensalidade_centavos": number,"plano_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "faixa_id": number,"mensalidade_centavos": number,"plano_id": string
                  }
                  Update: {
                    "faixa_id"?: number,"mensalidade_centavos"?: number,"plano_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "faixa_mensalidades_faixa_id_fkey"
      columns: ["faixa_id"]
isOneToOne: false
      referencedRelation: "faixas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "faixa_mensalidades_plano_id_fkey"
      columns: ["plano_id"]
isOneToOne: false
      referencedRelation: "planos"
      referencedColumns: ["id"]
    }
                  ]
                },"faixas": {
                  Row: {
                    "adesao_centavos": number | null,"categoria_id": string,"cobra_rastreador": boolean,"fipe_ate_centavos": number,"fipe_de_centavos": number,"id": number,"participacao_bps": number | null,"participacao_centavos": number | null,"tabela_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "adesao_centavos"?: number | null,"categoria_id": string,"cobra_rastreador"?: boolean,"fipe_ate_centavos": number,"fipe_de_centavos": number,"id"?: never,"participacao_bps"?: number | null,"participacao_centavos"?: number | null,"tabela_id": string
                  }
                  Update: {
                    "adesao_centavos"?: number | null,"categoria_id"?: string,"cobra_rastreador"?: boolean,"fipe_ate_centavos"?: number,"fipe_de_centavos"?: number,"id"?: never,"participacao_bps"?: number | null,"participacao_centavos"?: number | null,"tabela_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "faixas_categoria_id_fkey"
      columns: ["categoria_id"]
isOneToOne: false
      referencedRelation: "categorias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "faixas_tabela_id_fkey"
      columns: ["tabela_id"]
isOneToOne: false
      referencedRelation: "tabelas"
      referencedColumns: ["id"]
    }
                  ]
                },"listas_de_veiculos": {
                  Row: {
                    "id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id": string
                  }
                  Update: {
                    "id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"negociacao_historico": {
                  Row: {
                    "autor_id": string | null,"detalhe": string | null,"em": string,"evento": string,"id": number,"negociacao_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "autor_id"?: string | null,"detalhe"?: string | null,"em"?: string,"evento": string,"id"?: never,"negociacao_id": string
                  }
                  Update: {
                    "autor_id"?: string | null,"detalhe"?: string | null,"em"?: string,"evento"?: string,"id"?: never,"negociacao_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "negociacao_historico_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfis"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "negociacao_historico_negociacao_id_fkey"
      columns: ["negociacao_id"]
isOneToOne: false
      referencedRelation: "negociacoes"
      referencedColumns: ["id"]
    }
                  ]
                },"negociacoes": {
                  Row: {
                    "ano_modelo": number | null,"atualizada_em": string,"base_id": string,"cliente_celular": string,"cliente_email": string | null,"cliente_nome": string,"criada_em": string,"etapa": string,"id": string,"marca": string,"modelo": string,"motivo_perda": string | null,"placa": string | null,"tipo": string,"uf": string | null,"valor_fipe_centavos": number,"vendedor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ano_modelo"?: number | null,"atualizada_em"?: string,"base_id": string,"cliente_celular": string,"cliente_email"?: string | null,"cliente_nome": string,"criada_em"?: string,"etapa"?: string,"id"?: string,"marca": string,"modelo": string,"motivo_perda"?: string | null,"placa"?: string | null,"tipo": string,"uf"?: string | null,"valor_fipe_centavos": number,"vendedor_id": string
                  }
                  Update: {
                    "ano_modelo"?: number | null,"atualizada_em"?: string,"base_id"?: string,"cliente_celular"?: string,"cliente_email"?: string | null,"cliente_nome"?: string,"criada_em"?: string,"etapa"?: string,"id"?: string,"marca"?: string,"modelo"?: string,"motivo_perda"?: string | null,"placa"?: string | null,"tipo"?: string,"uf"?: string | null,"valor_fipe_centavos"?: number,"vendedor_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "negociacoes_base_id_fkey"
      columns: ["base_id"]
isOneToOne: false
      referencedRelation: "bases"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "negociacoes_vendedor_id_fkey"
      columns: ["vendedor_id"]
isOneToOne: false
      referencedRelation: "perfis"
      referencedColumns: ["id"]
    }
                  ]
                },"perfis": {
                  Row: {
                    "ativo": boolean,"base_id": string,"criado_em": string,"email": string,"id": string,"nome": string,"papel": string,"whatsapp": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ativo"?: boolean,"base_id": string,"criado_em"?: string,"email": string,"id": string,"nome": string,"papel": string,"whatsapp": string
                  }
                  Update: {
                    "ativo"?: boolean,"base_id"?: string,"criado_em"?: string,"email"?: string,"id"?: string,"nome"?: string,"papel"?: string,"whatsapp"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "perfis_base_id_fkey"
      columns: ["base_id"]
isOneToOne: false
      referencedRelation: "bases"
      referencedColumns: ["id"]
    }
                  ]
                },"plano_adicionais": {
                  Row: {
                    "adicional_id": string,"ordem": number,"plano_id": string,"preco_centavos": number,"regional_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "adicional_id": string,"ordem": number,"plano_id": string,"preco_centavos": number,"regional_id": string
                  }
                  Update: {
                    "adicional_id"?: string,"ordem"?: number,"plano_id"?: string,"preco_centavos"?: number,"regional_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "plano_adicionais_adicional_id_fkey"
      columns: ["adicional_id"]
isOneToOne: false
      referencedRelation: "adicionais"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "plano_adicionais_plano_id_regional_id_fkey"
      columns: ["plano_id","regional_id"]
isOneToOne: false
      referencedRelation: "plano_regionais"
      referencedColumns: ["plano_id","regional_id"]
    }
                  ]
                },"plano_regionais": {
                  Row: {
                    "plano_id": string,"regional_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "plano_id": string,"regional_id": string
                  }
                  Update: {
                    "plano_id"?: string,"regional_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "plano_regionais_plano_id_fkey"
      columns: ["plano_id"]
isOneToOne: false
      referencedRelation: "planos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "plano_regionais_regional_id_fkey"
      columns: ["regional_id"]
isOneToOne: false
      referencedRelation: "regionais"
      referencedColumns: ["id"]
    }
                  ]
                },"plano_servicos": {
                  Row: {
                    "detalhe": string | null,"ordem": number,"plano_id": string,"regional_id": string,"servico_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "detalhe"?: string | null,"ordem": number,"plano_id": string,"regional_id": string,"servico_id": string
                  }
                  Update: {
                    "detalhe"?: string | null,"ordem"?: number,"plano_id"?: string,"regional_id"?: string,"servico_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "plano_servicos_plano_id_regional_id_fkey"
      columns: ["plano_id","regional_id"]
isOneToOne: false
      referencedRelation: "plano_regionais"
      referencedColumns: ["plano_id","regional_id"]
    },{
      foreignKeyName: "plano_servicos_servico_id_fkey"
      columns: ["servico_id"]
isOneToOne: false
      referencedRelation: "servicos"
      referencedColumns: ["id"]
    }
                  ]
                },"planos": {
                  Row: {
                    "descricao": string | null,"id": string,"nome": string,"ordem": number,"tipo_veiculo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "descricao"?: string | null,"id": string,"nome": string,"ordem"?: number,"tipo_veiculo": string
                  }
                  Update: {
                    "descricao"?: string | null,"id"?: string,"nome"?: string,"ordem"?: number,"tipo_veiculo"?: string
                  }
                  Relationships: [
                    
                  ]
                },"proposta_situacao": {
                  Row: {
                    "acessos": number,"cotacao_id": string,"enviada_em": string | null,"primeiro_acesso_em": string | null,"ultimo_acesso_em": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "acessos"?: number,"cotacao_id": string,"enviada_em"?: string | null,"primeiro_acesso_em"?: string | null,"ultimo_acesso_em"?: string | null
                  }
                  Update: {
                    "acessos"?: number,"cotacao_id"?: string,"enviada_em"?: string | null,"primeiro_acesso_em"?: string | null,"ultimo_acesso_em"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "proposta_situacao_cotacao_id_fkey"
      columns: ["cotacao_id"]
isOneToOne: true
      referencedRelation: "cotacoes"
      referencedColumns: ["id"]
    }
                  ]
                },"regionais": {
                  Row: {
                    "id": string,"nome": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id": string,"nome": string
                  }
                  Update: {
                    "id"?: string,"nome"?: string
                  }
                  Relationships: [
                    
                  ]
                },"regional_ufs": {
                  Row: {
                    "regional_id": string,"uf": string
                  }
                  ComputedFields: never
                  Insert: {
                    "regional_id": string,"uf": string
                  }
                  Update: {
                    "regional_id"?: string,"uf"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "regional_ufs_regional_id_fkey"
      columns: ["regional_id"]
isOneToOne: false
      referencedRelation: "regionais"
      referencedColumns: ["id"]
    }
                  ]
                },"servicos": {
                  Row: {
                    "descricao": string | null,"id": string,"nome": string,"tipo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "descricao"?: string | null,"id": string,"nome": string,"tipo"?: string
                  }
                  Update: {
                    "descricao"?: string | null,"id"?: string,"nome"?: string,"tipo"?: string
                  }
                  Relationships: [
                    
                  ]
                },"tabelas": {
                  Row: {
                    "adesao_padrao_centavos": number,"id": string,"lista_id": string,"nome": string,"regional_id": string,"vigente_ate": string | null,"vigente_de": string
                  }
                  ComputedFields: never
                  Insert: {
                    "adesao_padrao_centavos": number,"id": string,"lista_id": string,"nome": string,"regional_id": string,"vigente_ate"?: string | null,"vigente_de": string
                  }
                  Update: {
                    "adesao_padrao_centavos"?: number,"id"?: string,"lista_id"?: string,"nome"?: string,"regional_id"?: string,"vigente_ate"?: string | null,"vigente_de"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "tabelas_lista_id_fkey"
      columns: ["lista_id"]
isOneToOne: false
      referencedRelation: "listas_de_veiculos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tabelas_regional_id_fkey"
      columns: ["regional_id"]
isOneToOne: false
      referencedRelation: "regionais"
      referencedColumns: ["id"]
    }
                  ]
                },"veiculo_marcas": {
                  Row: {
                    "ano_minimo": number | null,"categoria_id": string,"familias": (string)[],"lista_id": string,"marca": string,"marca_normalizada": string,"versoes": (string)[]
                  }
                  ComputedFields: never
                  Insert: {
                    "ano_minimo"?: number | null,"categoria_id": string,"familias": (string)[],"lista_id": string,"marca": string,"marca_normalizada": string,"versoes": (string)[]
                  }
                  Update: {
                    "ano_minimo"?: number | null,"categoria_id"?: string,"familias"?: (string)[],"lista_id"?: string,"marca"?: string,"marca_normalizada"?: string,"versoes"?: (string)[]
                  }
                  Relationships: [
                    {
      foreignKeyName: "veiculo_marcas_categoria_id_fkey"
      columns: ["categoria_id"]
isOneToOne: false
      referencedRelation: "categorias"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "veiculo_marcas_lista_id_fkey"
      columns: ["lista_id"]
isOneToOne: false
      referencedRelation: "listas_de_veiculos"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "dados_do_motor":
{ Args: { "p_marca": string }; Returns: Json
                           },
"duplicar_tabela":
{ Args: { "p_id": string,"p_nome": string,"p_origem": string,"p_vigente_de": string }; Returns: undefined
                           },
"gravar_cotacao":
{ Args: { "p_autor": string,"p_data": string,"p_negociacao": string,"p_retrato": Json,"p_status": string,"p_valida_ate": string }; Returns: {
              "id": string,"numero": number,"token": string
            }[]
                           },
"marcar_proposta_enviada":
{ Args: { "p_cotacao": string }; Returns: undefined
                           },
"registrar_acesso":
{ Args: { "p_token": string }; Returns: undefined
                           },
"salvar_adicional":
{ Args: { "p_conflita_com": (string)[],"p_id": string,"p_nome": string,"p_preco_centavos": number }; Returns: number
                           },
"salvar_base":
{ Args: { "p_id": string,"p_nome": string,"p_publico": string,"p_regionais": (string)[] }; Returns: undefined
                           },
"salvar_composicao":
{ Args: { "p_adicionais": Json,"p_atende": boolean,"p_plano": string,"p_regional": string,"p_servicos": Json }; Returns: undefined
                           },
"salvar_faixas":
{ Args: { "p_categoria": string,"p_faixas": Json,"p_tabela": string }; Returns: undefined
                           },
"salvar_regional":
{ Args: { "p_id": string,"p_nome": string,"p_ufs": (string)[] }; Returns: undefined
                           },
"ver_proposta":
{ Args: { "p_token": string }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            
          }
        }
} as const
