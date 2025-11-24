// ============================================
// CONFIGURAÇÃO DO SUPABASE
// ============================================

// IMPORTANTE: Substitua estas variáveis pelas suas credenciais do Supabase
// Você encontrará essas informações no painel do Supabase: https://supabase.com/dashboard
// Vá em: Settings > API > Project URL e Project API keys (anon/public)

const SUPABASE_CONFIG = {
    // URL do seu projeto Supabase (ex: https://xxxxxxxxxxxxx.supabase.co)
    url: 'https://dwcudskqlgtejkdeoncy.supabase.co',
    
    // Chave pública (anon key) do seu projeto Supabase
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR3Y3Vkc2txbGd0ZWprZGVvbmN5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM4NTc1NjIsImV4cCI6MjA3OTQzMzU2Mn0.d6ncfx2Nb2h5xdYuGt1_ko58NzQPdXMqKw0GCKXgyJc'
};

// Verifica se as configurações foram preenchidas
if (SUPABASE_CONFIG.url === 'SUA_URL_DO_SUPABASE_AQUI' || 
    SUPABASE_CONFIG.anonKey === 'SUA_CHAVE_ANON_AQUI') {
    console.warn('⚠️ ATENÇÃO: Configure as credenciais do Supabase no arquivo config.js');
    console.warn('⚠️ O sistema continuará funcionando com localStorage até que você configure o Supabase.');
} else {
    console.log('✅ Credenciais do Supabase configuradas!');
}

