.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara669 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara669 demo

grafico:
	./bin/ara669 grafico assets/grafico.svg

serve:
	./bin/ara669 serve

assets:
	python3 tools/gerar_assets.py

check: test
	./bin/ara669 grafico /tmp/ara669-grafico-check.svg
	diff assets/grafico.svg /tmp/ara669-grafico-check.svg
	./bin/ara669 demo > /dev/null
	./bin/ara669 caixa exemplo/reviews-exemplo.json > /dev/null
	./bin/ara669 exportar exemplo/reviews-exemplo.json --formato md > /dev/null

clean:
	rm -rf node_modules dist
