-- Troca os preços do banco local por valores inventados, para gravar telas sem mostrar a tabela da operação.
-- Nunca rode no banco publicado. Para voltar: npm run carga.
update faixa_mensalidades set mensalidade_centavos = round(mensalidade_centavos * 1.17 / 500) * 500 - 10 where mensalidade_centavos > 1000;
update plano_adicionais set preco_centavos = round(preco_centavos * 1.3 / 100) * 100 + 90 where preco_centavos > 0;
update adicionais set preco_centavos = round(preco_centavos * 1.3 / 100) * 100 + 90 where preco_centavos > 0;
update faixas set adesao_centavos = round(adesao_centavos * 1.2 / 1000) * 1000 where adesao_centavos > 0;
update faixas set participacao_centavos = round(participacao_centavos * 1.2 / 10000) * 10000 where participacao_centavos > 0;
update tabelas set adesao_padrao_centavos = round(adesao_padrao_centavos * 1.2 / 1000) * 1000;
