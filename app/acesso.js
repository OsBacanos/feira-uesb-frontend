'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';

export default function AccessForm({ signup }) {
  const [showPassword, setShowPassword] = useState(false);

  return <>
    <form className="access-form" method="post" aria-describedby="access-status" onSubmit={(event) => event.preventDefault()}>
      {signup && <label className="field">
        Nome completo
        <input name="nome" autoComplete="name" required />
      </label>}
      <label className="field">
        E-mail
        <input name="email" type="email" autoComplete={signup ? 'email' : 'username'} autoCapitalize="none" required />
      </label>
      {signup && <label className="field">
        Telefone
        <input name="telefone" type="tel" autoComplete="tel" required />
      </label>}
      <div className="field">
        <label htmlFor="access-password">Senha</label>
        <div className="access-password">
          <input id="access-password" name="senha" type={showPassword ? 'text' : 'password'} autoComplete={signup ? 'new-password' : 'current-password'} required />
          <button type="button" className="password-toggle" aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} aria-controls="access-password" onClick={() => setShowPassword((visible) => !visible)}>
            {showPassword ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
          </button>
        </div>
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
