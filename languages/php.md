# PHP

## Rules for agents

Copy the rules below into the project's `docs/dev-standards/rules/language.md` under a `### PHP` heading.

- Follow PSR-12, except that every opening brace goes on its own line, including after `if`, `for`, `foreach`, `while`,
  `switch`, `try` and closures. `else`, `elseif`, `catch` and `finally` go on a new line after the closing brace.
- Use `elseif`, never `else if`.
- In template files that mix PHP and HTML, the alternative syntax (`if (...):` ... `endif;`) is allowed. Nowhere else.
- Start every PHP file with `declare(strict_types=1);`.
- Type every parameter, return value and property.
- Classes, interfaces, traits and enums: `PascalCase`. Methods, functions and variables: `camelCase`. Constants: `UPPER_SNAKE_CASE`.
- One class per file, named after the class, autoloaded with PSR-4 through Composer.
- Every public class and method gets a PHPDoc block (`/** ... */`) with a one-line summary, plus `@param`, `@return` and `@throws`
  where they say more than the native types (for example array shapes: `@param array<string, int> $counts`).
- Database access uses PDO prepared statements or the framework's query builder. Never put variables inside SQL strings.
- Escape everything printed into HTML with `htmlspecialchars($value, ENT_QUOTES, 'UTF-8')`, or use a template engine that escapes by default.
- Hash passwords with `password_hash()` and check them with `password_verify()`.
- The version lives in a `VERSION` file in the project root (one line, `X.Y.Z`). Do not add a `version` field to `composer.json`.
- Tests use PHPUnit and live in `tests/`.

## Setup

Install as development dependencies:

```
composer require --dev friendsofphp/php-cs-fixer phpstan/phpstan phpunit/phpunit
```

`.php-cs-fixer.dist.php`:

```php
<?php

declare(strict_types=1);

// Formatter settings: PSR-12 with every opening brace on its own line.
$finder = PhpCsFixer\Finder::create()
    ->in(__DIR__)
    ->exclude(['vendor', 'node_modules', 'storage', 'cache']);

return (new PhpCsFixer\Config())
    ->setRiskyAllowed(true)
    ->setRules([
        '@PSR12' => true,
        'declare_strict_types' => true,
        'braces_position' => [
            'control_structures_opening_brace' => 'next_line_unless_newline_at_signature_end',
            'functions_opening_brace' => 'next_line_unless_newline_at_signature_end',
            'anonymous_functions_opening_brace' => 'next_line_unless_newline_at_signature_end',
            'classes_opening_brace' => 'next_line_unless_newline_at_signature_end',
            'anonymous_classes_opening_brace' => 'next_line_unless_newline_at_signature_end',
            'allow_single_line_anonymous_functions' => false,
            'allow_single_line_empty_anonymous_classes' => false,
        ],
        'control_structure_continuation_position' => ['position' => 'next_line'],
        'control_structure_braces' => true,
        'elseif' => true,
    ])
    ->setFinder($finder);
```

`phpstan.neon`:

```
parameters:
    level: 6
    paths:
        - src
        - tests
```

Add `.php-cs-fixer.cache` to `.gitignore`.

Commands for the `AGENTS.md` table:

| Task | Command |
| --- | --- |
| Install | `composer install` |
| Tests | `vendor/bin/phpunit tests` |
| Format | `vendor/bin/php-cs-fixer fix` |
| Lint | `vendor/bin/php-cs-fixer fix --dry-run --diff && vendor/bin/phpstan analyse` |
| Security audit | `composer audit` |

If the project is not under `src/` (for example a plain PHP site), change the `paths` in `phpstan.neon` to match.
