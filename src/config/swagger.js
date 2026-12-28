module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'TiketKu REST API',
    version: '1.0.0',
    description:
      'Dokumentasi OpenAPI untuk Final Project Pengembangan Web Service — TiketKu (Pemesanan Tiket Bus & Kereta). Autentikasi menggunakan JWT Bearer Token.'
  },
  servers: [{ url: '/', description: 'Current Server (Local / Vercel)' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    }
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'],
        security: [],
        summary: 'Registrasi akun baru (role user)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nama', 'email', 'no_hp', 'password'],
                properties: {
                  nama: { type: 'string', example: 'Budi Santoso' },
                  email: { type: 'string', example: 'budi@example.com' },
                  no_hp: { type: 'string', example: '081234567890' },
                  password: { type: 'string', example: 'password123' }
                }
              }
            }
          }
        },
        responses: { 201: { description: 'Registrasi berhasil' }, 409: { description: 'Email sudah terdaftar' } }
      }
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        security: [],
        summary: 'Login dan dapatkan Access Token + Refresh Token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'admin@tiketku.com' },
                  password: { type: 'string', example: 'admin1234' }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Login berhasil' }, 401: { description: 'Kredensial salah' } }
      }
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        security: [],
        summary: 'Perbarui Access Token menggunakan Refresh Token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['refreshToken'],
                properties: { refreshToken: { type: 'string' } }
              }
            }
          }
        },
        responses: { 200: { description: 'Token baru diterbitkan' }, 401: { description: 'Refresh Token tidak valid' } }
      }
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        security: [],
        summary: 'Logout dan cabut Refresh Token di server',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['refreshToken'],
                properties: { refreshToken: { type: 'string' } }
              }
            }
          }
        },
        responses: { 200: { description: 'Logout berhasil' } }
      }
    },
    '/rute': {
      get: {
        tags: ['Rute'],
        summary: 'Lihat & cari daftar rute',
        parameters: [
          { name: 'q', in: 'query', schema: { type: 'string' } },
          { name: 'jenis', in: 'query', schema: { type: 'string', enum: ['bus', 'kereta'] } }
        ],
        responses: { 200: { description: 'Daftar rute' } }
      },
      post: {
        tags: ['Rute'],
        summary: 'Tambah rute baru (Admin)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['jenis', 'operator', 'asal', 'tujuan', 'durasi_menit'],
                properties: {
                  jenis: { type: 'string', enum: ['bus', 'kereta'], example: 'kereta' },
                  operator: { type: 'string', example: 'KAI Argo Lawu' },
                  asal: { type: 'string', example: 'Solo Balapan' },
                  tujuan: { type: 'string', example: 'Gambir' },
                  durasi_menit: { type: 'integer', example: 420 }
                }
              }
            }
          }
        },
        responses: { 201: { description: 'Rute ditambahkan' }, 403: { description: 'Forbidden' } }
      }
    },
    '/rute/{id}': {
      get: {
        tags: ['Rute'],
        summary: 'Detail rute',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Detail rute' }, 404: { description: 'Tidak ditemukan' } }
      },
      put: {
        tags: ['Rute'],
        summary: 'Update rute (Admin)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  jenis: { type: 'string', enum: ['bus', 'kereta'], example: 'kereta' },
                  operator: { type: 'string', example: 'KAI Argo Dwipangga' },
                  asal: { type: 'string', example: 'Solo Balapan' },
                  tujuan: { type: 'string', example: 'Gambir' },
                  durasi_menit: { type: 'integer', example: 400 }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Rute diperbarui' } }
      },
      delete: {
        tags: ['Rute'],
        summary: 'Hapus rute (Admin)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Rute dihapus' }, 409: { description: 'Masih memiliki jadwal aktif' } }
      }
    },
    '/jadwal/search': {
      get: {
        tags: ['Jadwal'],
        summary: 'Pencarian jadwal',
        parameters: [
          { name: 'asal', in: 'query', schema: { type: 'string' } },
          { name: 'tujuan', in: 'query', schema: { type: 'string' } },
          { name: 'tanggal', in: 'query', schema: { type: 'string', example: '2026-12-30' } },
          { name: 'jenis', in: 'query', schema: { type: 'string', enum: ['bus', 'kereta'] } },
          { name: 'min_harga', in: 'query', schema: { type: 'number' } },
          { name: 'max_harga', in: 'query', schema: { type: 'number' } }
        ],
        responses: { 200: { description: 'Hasil pencarian jadwal' } }
      }
    },
    '/jadwal': {
      get: { tags: ['Jadwal'], summary: 'Lihat semua jadwal', responses: { 200: { description: 'Daftar jadwal' } } },
      post: {
        tags: ['Jadwal'],
        summary: 'Tambah jadwal (Admin)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['rute_id', 'tanggal', 'jam_berangkat', 'jam_tiba', 'kelas', 'harga', 'kapasitas'],
                properties: {
                  rute_id: { type: 'integer', example: 1 },
                  tanggal: { type: 'string', example: '2026-12-30' },
                  jam_berangkat: { type: 'string', example: '08:00:00' },
                  jam_tiba: { type: 'string', example: '15:00:00' },
                  kelas: { type: 'string', example: 'Eksekutif' },
                  harga: { type: 'number', example: 350000 },
                  kapasitas: { type: 'integer', example: 40 }
                }
              }
            }
          }
        },
        responses: { 201: { description: 'Jadwal ditambahkan' } }
      }
    },
    '/jadwal/{id}': {
      get: {
        tags: ['Jadwal'],
        summary: 'Detail jadwal',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Detail jadwal' } }
      },
      put: {
        tags: ['Jadwal'],
        summary: 'Update jadwal (Admin)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  rute_id: { type: 'integer', example: 1 },
                  tanggal: { type: 'string', example: '2026-12-30' },
                  jam_berangkat: { type: 'string', example: '09:00:00' },
                  jam_tiba: { type: 'string', example: '16:00:00' },
                  kelas: { type: 'string', example: 'Eksekutif' },
                  harga: { type: 'number', example: 375000 },
                  kapasitas: { type: 'integer', example: 40 }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Jadwal diperbarui' } }
      },
      delete: {
        tags: ['Jadwal'],
        summary: 'Hapus jadwal (Admin)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Jadwal dihapus' } }
      }
    },
    '/pesanan': {
      get: {
        tags: ['Pesanan'],
        summary: 'Riwayat pesanan (User: miliknya, Admin: semua)',
        parameters: [
          { name: 'q', in: 'query', schema: { type: 'string' }, description: 'Cari kode booking' },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['menunggu_pembayaran', 'dibayar', 'dibatalkan'] } },
          { name: 'tanggal', in: 'query', schema: { type: 'string' } }
        ],
        responses: { 200: { description: 'Daftar pesanan' } }
      },
      post: {
        tags: ['Pesanan'],
        summary: 'Buat pesanan baru (transaksi atomik kursi)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['jadwal_id', 'jumlah_penumpang', 'data_penumpang'],
                properties: {
                  jadwal_id: { type: 'integer', example: 1 },
                  jumlah_penumpang: { type: 'integer', example: 2 },
                  data_penumpang: {
                    type: 'array',
                    items: { type: 'object', properties: { nama: { type: 'string' } } },
                    example: [{ nama: 'Budi' }, { nama: 'Ani' }]
                  }
                }
              }
            }
          }
        },
        responses: { 201: { description: 'Pesanan berhasil dibuat' }, 409: { description: 'Kursi tidak mencukupi' } }
      }
    },
    '/pesanan/{id}': {
      get: {
        tags: ['Pesanan'],
        summary: 'Detail pesanan',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Detail pesanan' } }
      },
      put: {
        tags: ['Pesanan'],
        summary: 'Ubah data penumpang (status menunggu_pembayaran)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['data_penumpang'],
                properties: {
                  data_penumpang: {
                    type: 'array',
                    items: { type: 'object', properties: { nama: { type: 'string' } } },
                    example: [{ nama: 'Budi Update' }, { nama: 'Ani Update' }]
                  }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Data penumpang diperbarui' } }
      },
      delete: {
        tags: ['Pesanan'],
        summary: 'Batalkan pesanan & kembalikan kursi',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Pesanan dibatalkan' } }
      }
    },
    '/pesanan/{id}/bayar': {
      patch: {
        tags: ['Pesanan'],
        summary: 'Simulasi pembayaran pesanan',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Status berubah menjadi dibayar' } }
      }
    },
    '/users/me': {
      get: { tags: ['Users'], summary: 'Lihat profil sendiri', responses: { 200: { description: 'Profil pengguna' } } },
      put: {
        tags: ['Users'],
        summary: 'Update profil sendiri',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  nama: { type: 'string', example: 'Budi Santoso Updated' },
                  no_hp: { type: 'string', example: '081299998888' },
                  password: { type: 'string', example: 'passwordbaru123' }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Profil diperbarui' } }
      }
    },
    '/users': {
      get: {
        tags: ['Users'],
        summary: 'Lihat & cari semua pengguna (Admin)',
        parameters: [{ name: 'q', in: 'query', schema: { type: 'string' } }],
        responses: { 200: { description: 'Daftar pengguna' } }
      },
      post: {
        tags: ['Users'],
        summary: 'Tambah pengguna (Admin)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nama', 'email', 'no_hp', 'password'],
                properties: {
                  nama: { type: 'string', example: 'Siti Aminah' },
                  email: { type: 'string', example: 'siti@tiketku.com' },
                  no_hp: { type: 'string', example: '081234567891' },
                  password: { type: 'string', example: 'password123' },
                  role: { type: 'string', enum: ['user', 'admin'], example: 'user' }
                }
              }
            }
          }
        },
        responses: { 201: { description: 'Pengguna dibuat' } }
      }
    },
    '/users/{id}': {
      get: {
        tags: ['Users'],
        summary: 'Detail pengguna (Admin)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Detail pengguna' } }
      },
      put: {
        tags: ['Users'],
        summary: 'Update pengguna / role (Admin)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  nama: { type: 'string', example: 'Siti Aminah Updated' },
                  no_hp: { type: 'string', example: '081234567899' },
                  role: { type: 'string', enum: ['user', 'admin'], example: 'admin' }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Pengguna diperbarui' } }
      },
      delete: {
        tags: ['Users'],
        summary: 'Hapus pengguna (Admin, tidak bisa hapus diri sendiri)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Pengguna dihapus' } }
      }
    }
  }
};