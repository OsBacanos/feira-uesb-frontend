'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { passwordGuidance, signupFieldError } from './validacao-cadastro';
import { login, registerVendor } from './acoes-acesso';

export default function AccessForm({ signup, enabled, registered }) {
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [values, setValues] = useState({});
  const [result, submit, pending] = useActionState(async (previous, formData) => {
    setErrors({});
    return (signup ? registerVendor : login)(previous, formData);
  }, null);

  function errorFor(name) {
    return errors[name] ?? result?.errors?.[name];
  }

  function checkField({ currentTarget }, whileTyping = false) {
    const { name, value } = currentTarget;
    if (signup && (!whileTyping || errorFor(name))) {
      setErrors((previous) => ({ ...previous, [name]: signupFieldError(name, value) }));
    }
  }

  function fieldValidation(name, hint) {
    return {
      value: values[name] ?? '',
      'aria-invalid': errorFor(name) ? true : undefined,
      'aria-describedby': errorFor(name) ? `signup-${name}-error` : hint,
      onBlur: checkField,
      onChange: (event) => {
        const value = event.currentTarget.value;
        setValues((previous) => ({ ...previous, [name]: value }));
        checkField(event, true);
      }
    };
  }

  function fieldError(name) {
    const error = errorFor(name);
    return error && <span className="form-error" id={`signup-${name}-error`} role="alert">{error}</span>;
  }

  return <>
    <form className="access-form" action={submit} aria-busy={pending}>
      {registered && <p className="empty" role="status">Conta criada. Entre com seu e-mail e senha.</p>}
      {signup && <div className="field">
        <label className="field">Nome completo
          <input name="nome" autoComplete="name" required {...fieldValidation('nome')} />
        </label>
        {fieldError('nome')}
      </div>}
      <div className="field">
        <label className="field">E-mail
          <input name="email" type="email" autoComplete={signup ? 'email' : 'username'} autoCapitalize="none" maxLength={254} required {...fieldValidation('email')} />
        </label>
        {fieldError('email')}
      </div>
      {signup && <div className="field">
        <label className="field">Telefone
          <input name="telefone" type="tel" autoComplete="tel" required {...fieldValidation('telefone')} />
        </label>
        {fieldError('telefone')}
      </div>}
      <div className="field">
        <label htmlFor="access-password">Senha</label>
        <div className="access-password">
          <input id="access-password" name="senha" type={showPassword ? 'text' : 'password'} autoComplete={signup ? 'new-password' : 'current-password'} minLength={signup ? 8 : undefined} maxLength={signup ? 128 : undefined} required {...fieldValidation('senha', signup ? 'signup-password-hint' : undefined)} />
          <button type="button" className="password-toggle" aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} aria-controls="access-password" onClick={() => setShowPassword((visible) => !visible)}>
            {showPassword ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
          </button>
        </div>
        {signup && (fieldError('senha') || <span id="signup-password-hint" className="muted">{passwordGuidance}</span>)}
      </div>
      <button className="button primary" type="submit" disabled={!enabled || pending}>
        {pending ? 'Aguarde…' : signup ? 'Criar conta' : 'Entrar'} <ArrowRight size={17} aria-hidden="true" />
      </button>
      {result?.error && <p className="form-error" role="alert">{result.error}</p>}
      {!enabled && <p className="access-status">O serviço de contas está indisponível no momento.</p>}
    </form>
    <p className="access-alternate">
      {signup ? 'Já tem conta? ' : 'Vai vender na feira? '}
      <Link className="text-link" href={signup ? '/entrar' : '/cadastro'}>
        {signup ? 'Entrar' : 'Cadastrar-se como feirante'}
      </Link>
    </p>
  </>;
}
