'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { passwordGuidance, signupFieldError } from './validacao-cadastro';

export default function AccessForm({ signup }) {
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  function checkField({ currentTarget }, whileTyping = false) {
    const { name, value } = currentTarget;
    if (signup && (!whileTyping || errors[name])) {
      setErrors((previous) => ({ ...previous, [name]: signupFieldError(name, value) }));
    }
  }

  function fieldValidation(name, hint) {
    return {
      'aria-invalid': errors[name] ? true : undefined,
      'aria-describedby': errors[name] ? `signup-${name}-error` : hint,
      onBlur: checkField,
      onChange: (event) => checkField(event, true)
    };
  }

  function fieldError(name) {
    return errors[name] && <span className="form-error" id={`signup-${name}-error`} role="alert">{errors[name]}</span>;
  }

  return <>
    <form className="access-form" method="post" aria-describedby="access-status" onSubmit={(event) => event.preventDefault()}>
      {signup && <div className="field">
        <label className="field">Nome completo
          <input name="nome" autoComplete="name" required {...fieldValidation('nome')} />
        </label>
        {fieldError('nome')}
      </div>}
      <div className="field">
        <label className="field">E-mail
          <input name="email" type="email" autoComplete={signup ? 'email' : 'username'} autoCapitalize="none" maxLength={signup ? 254 : undefined} required {...fieldValidation('email')} />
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
      <button className="button primary" type="submit" disabled>
        {signup ? 'Criar conta' : 'Entrar'} <ArrowRight size={17} aria-hidden="true" />
      </button>
      <p className="access-status" id="access-status">
        {signup ? 'O cadastro de feirantes ainda está indisponível.' : 'A entrada nas contas ainda está indisponível.'}
      </p>
    </form>
    <p className="access-alternate">
      {signup ? 'Já tem conta? ' : 'Vai vender na feira? '}
      <Link className="text-link" href={signup ? '/entrar' : '/cadastro'}>
        {signup ? 'Entrar' : 'Cadastrar-se como feirante'}
      </Link>
    </p>
  </>;
}
